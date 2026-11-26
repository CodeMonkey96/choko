/* Choko · money-year.html (script 3) · © Choko. All rights reserved. */
(function(){
/* =========================================================
   CONFIG
   ========================================================= */
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const LEVELS=[
  {n:'Money Rookie', xp:0},
  {n:'Saver',        xp:200,  unlock:'Sipho\'s story · 🛡️ Rainy Day Shield'},
  {n:'Planner',      xp:500,  unlock:'Naledi\'s story · 🔴 Hard mode'},
  {n:'Hustler',      xp:900,  unlock:'Thabo\'s story · business storyline for everyone'},
  {n:'Investor',     xp:1400, unlock:'Choose your year type'},
  {n:'Money Boss',   xp:2000, unlock:'Money Boss title'},
  {n:'Legend',       xp:2800, unlock:'Legend title'}
];
const CHARS={
  lerato:{name:'Lerato',age:15,ic:'🏙️',where:'Township, Gauteng',blurb:'Takes a taxi to school and helps at her aunt\'s spaza.',lvl:0,
    pocket:600,pocketLabel:'Pocket money',side:{label:'Spaza shifts',vals:()=>[100,150,200,200,250,300]},
    taxi:m=>m>=10?60:m>=4?55:50, taxiLabel:'Taxi to school', lunch:m=>m>=7?45:40, household:0, dataMult:1,
    goals:[{id:'g1',name:'School trip',ic:'🚌',amt:300,due:3,happy:15},{id:'g2',name:'New phone',ic:'📱',amt:1500,due:11,happy:20}]},
  sipho:{name:'Sipho',age:16,ic:'🌾',where:'Village, Eastern Cape',blurb:'Walks 5km to the bus. Works weekends on a neighbour\'s farm; harvest pays more.',lvl:1,
    pocket:350,pocketLabel:'Pocket money',side:{label:'Farm work',vals:m=>[3,4,5].includes(m)?[300,400,450]:m===12?[200,250]:[100,150,200]},
    taxi:m=>m>=6?40:35, taxiLabel:'Bus fare', lunch:()=>30, household:0, dataMult:1.15,
    goals:[{id:'g1',name:'Bicycle',ic:'🚲',amt:900,due:6,happy:18},{id:'g2',name:'School trip',ic:'🚌',amt:350,due:9,happy:15}]},
  naledi:{name:'Naledi',age:17,ic:'💇🏾‍♀️',where:'Soweto',blurb:'Runs a snack-and-braiding hustle from home. Income swings a lot.',lvl:2,
    pocket:300,pocketLabel:'Pocket money',side:{label:'Hustle income',vals:m=>m===12||m===4?[400,550,700]:[150,250,350,450,600]},
    taxi:m=>m>=4?55:50, taxiLabel:'Taxi to school', lunch:m=>m>=7?45:40, household:0, dataMult:1, biz:true,
    goals:[{id:'g1',name:'Hair dryer & stock',ic:'💨',amt:800,due:5,happy:15},{id:'g2',name:'Laptop',ic:'💻',amt:2500,due:12,happy:22}]},
  thabo:{name:'Thabo',age:16,ic:'🏠',where:'Matlosana, North West',blurb:'Lives with his older sister and pays his share of the household from piece jobs.',lvl:3,
    pocket:450,pocketLabel:'From your sister',side:{label:'Piece jobs (gardens, car washes)',vals:()=>[100,200,250,300]},
    taxi:m=>m>=4?55:50, taxiLabel:'Taxi to school', lunch:()=>35, household:200, dataMult:1,
    goals:[{id:'g1',name:'School shoes',ic:'👞',amt:400,due:2,happy:12},{id:'g2',name:'Matric farewell outfit',ic:'🕺🏾',amt:1200,due:10,happy:22}]}
};
const MODES={
  easy:  {n:'Easy',  ic:'🟢', d:'Steady income, softer surprises', xp:0.75, pocket:100, timer:20, rewinds:5, lvl:0},
  normal:{n:'Normal',ic:'🟡', d:'Real-life mix',                  xp:1,    pocket:0,   timer:12, rewinds:3, lvl:0},
  hard:  {n:'Hard',  ic:'🔴', d:'Irregular income, help with bills, higher prices', xp:1.5, pocket:0, timer:8, rewinds:2, lvl:2}
};
const YEARS={
  normal:{n:'Normal year',ic:'📅',d:'A typical year'},
  boom:{n:'Boom year',ic:'🚀',d:'Side income is up, markets are kind'},
  recession:{n:'Tough economy',ic:'🌧️',d:'Prices jump from April, markets fall harder'},
  loadshedding:{n:'Load-shedding year',ic:'🕯️',d:'Power cuts hit studying and data'}
};
const PLANS={
  monthly:{n:'Monthly bundle: 4GB', base:m=>m>=8?179:169, per:'month', gb:4, happy:0},
  weekly: {n:'Weekly bundle: 1GB',  base:m=>m>=8?65:59,   per:'week',  gb:1, happy:0},
  daily:  {n:'Daily bundles: 100MB',base:()=>70,          per:'week',  gb:0.7, happy:-2},
  airtime:{n:'No bundle, just airtime',base:()=>120,      per:'week',  gb:0.24,happy:-4}
};
const SCAM_CARDS={
  scam_prize:{ic:'🎰',n:'Fake Prize',rule:'If you must pay to receive a prize, it\'s a scam.'},
  scam_bank:{ic:'🏦',n:'Bank Phishing',rule:'Banks never ask for your PIN. Use the official app.'},
  scam_otp:{ic:'📞',n:'OTP Call',rule:'Never read an OTP to anyone, even "the bank".'},
  scam_club:{ic:'📈',n:'Ponzi Club',rule:'"30% a week" is paid from new members\' money until it collapses.'},
  scam_shop:{ic:'🛒',n:'Fake Shop',rule:'Too cheap + EFT only + no reviews = fake shop.'},
  scam_family:{ic:'💬',n:'"New Number"',rule:'Call their old number before sending money.'},
  scam_job:{ic:'💼',n:'Fake Job',rule:'Real jobs pay you, not the other way round.'},
  scam_bursary:{ic:'🎓',n:'Fake Bursary',rule:'Real bursaries have an application process and never charge fees.'},
  scam_mule:{ic:'🧳',n:'Money Mule',rule:'Never let anyone move money through your account. It\'s a crime.'},
  scam_simswap:{ic:'📵',n:'SIM Swap',rule:'Sudden "No service"? Freeze your bank and call your network immediately.'}
};
const MOMENTS={
  first_invest:{ic:'🌱',n:'First Investment',d:'Put money in the index fund'},
  first_goal:{ic:'🎯',n:'Goal Hit',d:'Reached a savings goal'},
  both_goals:{ic:'🏁',n:'Double Goal',d:'Hit both goals in one year'},
  three_star:{ic:'⭐',n:'Perfect Month',d:'Earned 3 stars in a month'},
  star_30:{ic:'🌟',n:'Star Collector',d:'30+ stars in one year'},
  challenge_6:{ic:'🏆',n:'Challenge Champ',d:'6 monthly challenges in a year'},
  debt_free:{ic:'🕊️',n:'Debt-Free Year',d:'No credit or loan shark all year'},
  bursary:{ic:'🎓',n:'Bursary Winner',d:'Won the bursary'},
  biz_owner:{ic:'🏪',n:'Business Owner',d:'Kept a business running to December'},
  comeback:{ic:'🧗',n:'Debt Comeback',d:'Used a repayment plan and finished the year in the green'},
  hard_win:{ic:'🔥',n:'Hard Mode Hero',d:'Finished Hard mode with both goals'},
  scam_master:{ic:'🕵️',n:'Scam Master',d:'Collected all 8 scam cards'},
  all_chars:{ic:'🌍',n:'Four Lives',d:'Finished a year with every character'}
};
const QUIZ=[
  {q:'Which way of buying data usually costs the least per GB?', o:['Out-of-bundle airtime','Small daily bundles','A bigger monthly bundle','They all cost the same'], a:2},
  {q:'An SMS says you won R5,000, but you must send R50 airtime first. What is it?', o:['A lucky break','A scam','A bank promotion','A competition fee'], a:1},
  {q:'What is an emergency fund?', o:['Money for sales','Money set aside for surprises','A loan from a friend','Your data budget'], a:1},
  {q:'A mashonisa lends you R200, and you must pay back R300 next month. What interest is that for one month?', o:['5%','15%','50%','100%'], a:2},
  {q:'For long-term saving, which is usually less risky?', o:['One hyped crypto coin','A "30% a week" investment club','An index fund spread across many companies','Lending to friends'], a:2},
  {q:'Prices slowly going up over time is called…', o:['Interest','Inflation','Dividends','Budgeting'], a:1},
  {q:'A R99-a-month streaming subscription costs how much over a year?', o:['R99','R500','R1,188','R990'], a:2}
];

/* =========================================================
   LANGUAGE (UI labels only; draft translations, need native-speaker review)
   ========================================================= */
const I18N={
 af:{'Next →':'Volgende →','Start the year →':'Begin die jaar →','Or start a new year':'Of begin \'n nuwe jaar',"Who's playing?":'Wie speel?','Your name or nickname':'Jou naam of bynaam','Choose your life':'Kies jou lewe','Difficulty':'Moeilikheidsgraad','Money in':'Geld in','Already committed':'Reeds vasgelê','News':'Nuus','Plan my budget →':'Beplan my begroting →','Choose your data plan':'Kies jou dataplan','Split your money into jars':'Verdeel jou geld in flesse','Start week 1 →':'Begin week 1 →',"This week's regular costs":'Hierdie week se vaste koste','Pay & continue →':'Betaal en gaan voort →','What happened:':'Wat het gebeur:','Money tip:':'Geldwenk:','Continue →':'Gaan voort →','Stars this month':'Sterre hierdie maand','Goals':'Doelwitte','This month':'Hierdie maand','Investment desk':'Beleggingstoonbank','Save & exit':'Stoor en verlaat','Accept challenge':'Aanvaar uitdaging','Skip':'Slaan oor','Happiness':'Geluk','Travel':'Vervoer','Data':'Data','Food':'Kos','Savings':'Spaar','Fun':'Pret','Your story':'Jou storie','Badges':'Kentekens','Final quiz →':'Finale vasvra →','Read aloud':'Lees hardop','Decide fast:':'Besluit vinnig:','Language':'Taal','Low-data mode':'Laedata-modus'},
 zu:{'Next →':'Okulandelayo →','Start the year →':'Qala unyaka →','Or start a new year':'Noma qala unyaka omusha',"Who's playing?":'Ubani odlalayo?','Your name or nickname':'Igama lakho noma isidlaliso','Choose your life':'Khetha impilo yakho','Difficulty':'Ubunzima','Money in':'Imali engenayo','Already committed':'Okuvele kukhokhelwe','News':'Izindaba','Plan my budget →':'Hlela isabelomali sami →','Choose your data plan':'Khetha uhlelo lwakho lwedatha','Split your money into jars':'Hlukanisa imali yakho ezitsheni','Start week 1 →':'Qala iviki 1 →',"This week's regular costs":'Izindleko ezijwayelekile zaleli viki','Pay & continue →':'Khokha uqhubeke →','What happened:':'Kwenzekeni:','Money tip:':'Ithiphu lemali:','Continue →':'Qhubeka →','Stars this month':'Izinkanyezi zale nyanga','Goals':'Izinhloso','This month':'Le nyanga','Investment desk':'Ukutshala imali','Save & exit':'Londoloza uphume','Accept challenge':'Yamukela inselelo','Skip':'Yeqa','Happiness':'Injabulo','Travel':'Ukuhamba','Data':'Idatha','Food':'Ukudla','Savings':'Ukonga','Fun':'Ubumnandi','Your story':'Indaba yakho','Badges':'Amabheji','Final quiz →':'Imibuzo yokugcina →','Read aloud':'Funda ngokuzwakalayo','Decide fast:':'Nquma ngokushesha:','Language':'Ulimi','Low-data mode':'Imodi yedatha encane'}
};
/* language follows the main Choko language setting (menu ☰); Setswana stories come from the shared dictionaries */
let LANG='en'; try{ const g=window.FLI18N&&FLI18N.get?FLI18N.get():'en'; LANG=(g==='af'||g==='zu')?g:'en'; }catch(e){}
let LOWDATA=false; try{LOWDATA=localStorage.getItem('moneymoves_lowdata')==='1';}catch(e){}
function T(t){const L=I18N[LANG];return (L&&L[t])||t;}
function setLang(l){LANG=l;try{localStorage.setItem('moneymoves_lang',l);}catch(e){}render();}
function setLowData(v){try{localStorage.setItem('moneymoves_lowdata',v?'1':'0');}catch(e){} if(S.screen==='month'||S.screen==='monthEnd') save(); location.reload();}

/* =========================================================
   HELPERS
   ========================================================= */
const $=s=>document.querySelector(s), app=$('#app');
const R=n=>(n<0?'−':'')+'R'+Math.abs(Math.round(n)).toLocaleString('en-ZA');
const pct=x=>(x>=0?'+':'−')+Math.abs(x*100).toFixed(1)+'%';
function hashStr(t){let h=1779033703^t.length;for(let i=0;i<t.length;i++){h=Math.imul(h^t.charCodeAt(i),3432918353);h=h<<13|h>>>19;}return h>>>0;}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let rnd=Math.random;
function seedRng(tag){ rnd = S&&S.yearCode ? mulberry(hashStr(S.yearCode+'|'+tag)) : Math.random; }
const pick=a=>a[Math.floor(rnd()*a.length)];
const chance=p=>rnd()<p;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const r5=v=>Math.round(v/5)*5;
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function gauss(){let s=0;for(let i=0;i<6;i++)s+=rnd();return (s-3)/Math.sqrt(.5);}
function levelIdx(xp){let i=0;LEVELS.forEach((l,k)=>{if(xp>=l.xp)i=k;});return i;}

/* ---------- player profiles (per device, by name) ---------- */
const PKEY='moneymoves_profiles_v1';
function allProfiles(){try{return JSON.parse(localStorage.getItem(PKEY)||'{}');}catch(e){return {};}}
function loadProfile(name){const k=(name||'player').trim().toLowerCase()||'player';const p=allProfiles()[k];return Object.assign({xp:0,cards:[],moments:[],years:0,best:0,chars:[]},p||{});}
function saveProfile(){try{const all=allProfiles();all[(S.name||'player').trim().toLowerCase()||'player']=P;localStorage.setItem(PKEY,JSON.stringify(all));}catch(e){}}
let P=loadProfile('');

/* =========================================================
   STATE
   ========================================================= */
let S;
function fresh(){
  S={v:2,screen:'home',name:'',classCode:'',charId:'lerato',mode:'normal',yearType:'random',pre:[],post:[],qi:0,
     month:1,week:1,step:'news',jars:{transport:0,data:0,food:0,savings:0,fun:0},happy:60,rep:50,know:0,plan:'monthly',
     owedFriend:0,owedShark:0,recurring:[],inv:{fund:0,coin:0,fd:0,fdMature:0,fundOn:false,coinOn:false,savAcct:false},
     used:[],seeds:[],flags:{},deck:[],perWeek:[1,1,1,1],recent:[],ev:null,evIdx:[],outcome:null,
     m:null,history:[],notes:[],goalsHit:{},challengesDone:0,challengesTried:0,stars:[],
     scamLost:0,scamsSpotted:0,sharkUsed:false,bnplUsed:false,raidTotal:0,
     xpMonth:0,xpYear:0,pendCards:[],pendMoments:[],yearCards:[],yearMoments:[],levelUps:[],snap:null,rewinds:3,final:null,
     yearCode:'',evLog:{},order:{},sid:'',monthSecs:[],fl:null,lendNeed:0};
}
fresh();
function CH(){return CHARS[S.charId];}
function M(){return MODES[S.mode];}
function goals(){return CH().goals;}
function priceMult(m){return (S.mode==='hard'?1.1:1)*(S.yearType==='recession'&&m>=4?1.1:1);}
function taxiFare(m){return r5(CH().taxi(m)*priceMult(m));}
function lunch(m){return r5(CH().lunch(m)*priceMult(m));}
function planPrice(id,m){return r5(PLANS[id].base(m)*CH().dataMult*(S.yearType==='loadshedding'?1.15:1)*(S.mode==='hard'?1.05:1));}
function perGB(id,m){const p=PLANS[id];return Math.round((p.per==='week'?planPrice(id,m)*4:planPrice(id,m))/(p.gb*(p.per==='week'?4:1)));}

/* ---------- money + stats ---------- */
function mood(d){S.happy=clamp(Math.round(S.happy+d),0,100);}
function rep(d){S.rep=clamp(Math.round(S.rep+d),0,100);}
function know(d){S.know=Math.max(0,S.know+d);}
function add(k,a){S.jars[k]+=a;}
function label(k){return {transport:'transport',data:'data',food:'food',savings:'savings',fun:'fun'}[k];}
function spend(k,amt,why){
  let need=amt;
  if(k==='fun'&&S.m) S.m.funSpent+=amt;
  const take=j=>{const t=Math.min(Math.max(0,S.jars[j]),need);S.jars[j]-=t;need-=t;return t;};
  take(k); if(need<=0) return;
  for(const j of ['fun','food','data','transport'].filter(j=>j!==k)){ if(need<=0)break; const t=take(j); if(t>0) S.notes.push(`Your ${label(k)} jar ran dry, so ${R(t)} came out of ${label(j)}.`); }
  if(need>0){ const t=take('savings'); if(t>0){ S.m.raided+=t; S.raidTotal+=t; S.notes.push(`Ouch, ${R(t)} came out of your savings${why?' for '+why:''}.`);} }
  if(need>0 && S.fl){ S.lendNeed+=need; return; }   // the lender pop-up opens after this screen draws
  if(need>0){
    S.owedFriend+=need;
    if(S.rep>=65){ S.notes.push(`You ran out, and a friend lent you ${R(need)} without a fuss. Good friends help (pay them back next month).`); }
    else { mood(-5); S.notes.push(`You ran out of money and had to borrow ${R(need)} from a friend. It gets paid back next month.`); }
  }
}
function shieldOn(){return levelIdx(P.xp)>=1;}
function emergency(amt,why){
  // Rainy Day Shield (Level 2+): with R300+ saved you can pay an emergency from savings at a better price, without it counting as a raid
  if(shieldOn() && S.jars.savings>=300){
    const cost=Math.round(amt*0.7); S.jars.savings-=cost;
    S.notes.push(`🛡️ Rainy Day Shield: you had an emergency fund, so you paid cash from savings and got a better deal: ${R(cost)} instead of ${R(amt)}.`);
    return cost;
  }
  spend('fun',amt,why); mood(-3); return amt;
}
function netWorth(){
  const cash=Object.values(S.jars).reduce((a,b)=>a+b,0);
  const debt=debtTotal();
  return cash+S.inv.fund+S.inv.coin+S.inv.fd-debt;
}
function debtTotal(){return S.owedFriend+S.owedShark+S.recurring.filter(r=>r.kind==='debt').reduce((a,r)=>a+r.amt*(r.left||0),0)+(S.fl?S.fl.debts.reduce((a,d)=>a+d.balance,0):0);}
function addRec(r){S.recurring=S.recurring.filter(x=>x.id!==r.id);S.recurring.push(r);}
function getRec(id){return S.recurring.find(r=>r.id===id);}
function seed(ahead,id){const at=S.month+ahead; if(at<=12) S.seeds.push({m:at,id});}
function invFromSav(k,amt){const t=Math.min(amt,Math.max(0,S.jars.savings));S.jars.savings-=t;S.inv[k]+=t;if(S.m)S.m.movedToInv+=t;if(k==='fund'&&t>0)moment('first_invest');return t;}

/* ---------- XP, cards, moments (pending until the month is committed) ---------- */
function xp(n){S.xpMonth+=Math.round(n*M().xp);}
function card(id){ if(!P.cards.includes(id)&&!S.pendCards.includes(id)){S.pendCards.push(id);S.notes.push(`🃏 New scam card: <b>${SCAM_CARDS[id].n}</b>! Added to your collection.`);} }
function moment(id){ if(!P.moments.includes(id)&&!S.pendMoments.includes(id)){S.pendMoments.push(id);S.notes.push(`📸 Money Moment unlocked: <b>${MOMENTS[id].n}</b>`);} }
function commitMonth(){
  const before=levelIdx(P.xp);
  P.xp+=S.xpMonth; S.xpYear+=S.xpMonth; S.xpMonth=0;
  S.pendCards.forEach(c=>{if(!P.cards.includes(c)){P.cards.push(c);S.yearCards.push(c);}});
  S.pendMoments.forEach(c=>{if(!P.moments.includes(c)){P.moments.push(c);S.yearMoments.push(c);}});
  S.pendCards=[];S.pendMoments=[];
  if(Object.keys(SCAM_CARDS).every(c=>P.cards.includes(c))&&!P.moments.includes('scam_master')){P.moments.push('scam_master');S.yearMoments.push('scam_master');}
  const after=levelIdx(P.xp);
  for(let i=before+1;i<=after;i++) S.levelUps.push(i);
  saveProfile();
}

/* =========================================================
   EVENTS
   ========================================================= */
const E={};
function ev(id,o){E[id]=Object.assign({id,weight:1,once:false,when:()=>true,seedOnly:false,timed:false},o);}

// ----- everyday life (with trade-offs)
ev('mall',{ic:'🎬',tag:'Social',title:'Mall plans',text:'Friends are going to the mall on Saturday: movie, food and arcade.',tip:'Fun belongs in a budget. Friendships matter too. The trick is planning for both.',ch:[
  {t:'Go all in',s:'R150',run:()=>{spend('fun',150);mood(12);rep(6);return 'Best day ever. Your friends loved having you there. R150 gone.';}},
  {t:'Just the movie',s:'R60',smart:1,run:()=>{spend('fun',60);mood(8);rep(3);return 'Fun, and you kept R90.';}},
  {t:'Suggest soccer at the park instead',s:'Free',run:()=>{mood(4);rep(-3);return 'Free fun, but a few friends thought it was lame and went to the mall without you.';}}]});
ev('tuck',{ic:'🍫',tag:'Habits',title:'Tuck shop temptation',text:'New snacks at the tuck shop. Buying every day adds R50 this week.',tip:'Small daily spends add up. R10 a day is about R200 a month.',ch:[
  {t:'Every day',s:'R50',run:()=>{spend('food',50);mood(4);return 'Yum. Your food jar is feeling it.';}},
  {t:'Just once',s:'R10',smart:1,run:()=>{spend('food',10);mood(2);return 'A treat, without the damage.';}},
  {t:'Pack snacks from home',s:'Free',smart:1,run:()=>{know(1);return 'Home snacks cost you nothing.';}}]});
ev('party',{ic:'🎂',tag:'Social',title:'Best friend\'s 16th',text:'Your best friend is turning 16. Everyone is bringing a gift.',tip:'Thoughtful doesn\'t have to mean expensive. But showing up matters.',ch:[
  {t:'Buy a nice gift',s:'R120',run:()=>{spend('fun',120);mood(8);rep(8);return 'They loved it. Your wallet, less so.';}},
  {t:'Small gift + handmade card',s:'R40',smart:1,run:()=>{spend('fun',40);mood(7);rep(6);return 'The card was the hit of the party.';}},
  {t:'Skip the party',s:'Free',run:()=>{mood(-8);rep(-12);if(S.rep<35)seed(1,'lonely');return 'You saved money, but your friend was hurt you didn\'t come.';}}]});
ev('sale',{ic:'👟',tag:'Impulse',timed:true,title:'Flash sale: 10 minutes left!',text:'Sneakers you like are 50% off: R350, but only for the next 10 minutes.',tip:'"Today only" is designed to rush you. If it wasn\'t in your plan, sleep on it.',ch:[
  {t:'Buy them now',s:'R350',run:()=>{spend('fun',350,'sneakers');mood(10);rep(3);return 'Fresh kicks! Hope the rest of the month is quiet.';}},
  {t:'Walk away',s:'',smart:1,run:()=>{mood(-3);know(1);return 'Hard, but your plan survives. (They were on "sale" again next week.)';}}]});
ev('borrow',{ic:'🤝',tag:'Friends',title:'Your cousin needs a loan',text:'Your cousin asks to borrow R100 "until month-end".',tip:'Only lend money you can afford not to get back. But generosity is often remembered.',ch:[
  {t:'Lend R100',s:'',run:()=>{spend('fun',100);rep(8);S.flags.cousin='full';seed(3,'cousin_return');return 'Your cousin hugged you. Will you see that money again?';}},
  {t:'Lend R40, what you can spare',s:'',smart:1,run:()=>{spend('fun',40);rep(4);S.flags.cousin='half';seed(2,'cousin_return');return 'Fair and safe.';}},
  {t:'Say no, kindly',s:'',run:()=>{rep(-6);return 'Awkward for a day, but your budget is safe.';}}]});
ev('crack',{ic:'📵',tag:'Emergency',title:'Cracked screen',text:'Your phone slipped and the screen cracked.',tip:'An emergency fund is money set aside for surprises like this. Cheapest isn\'t always cheapest.',ch:[
  {t:'Proper repair at the mall',s:'R250',run:()=>{emergency(250,'the repair');return 'Good as new, with a 6-month guarantee.';}},
  {t:'Cheap repair from a guy at the taxi rank',s:'R120',run:()=>{spend('fun',120,'the repair');if(chance(.55))seed(2,'repair_fail');return 'Fixed for less… for now.';}},
  {t:'Live with it',s:'Free',run:()=>{mood(-6);return 'It works… mostly.';}}]});
ev('stream',{ic:'📺',tag:'Data',title:'Data running low',text:'You binged a series and your data is nearly gone mid-week.',tip:'Out-of-bundle rates cost far more than bundles. Free Wi-Fi is your friend.',ch:[
  {t:'Top-up: 250MB',s:'R29',run:()=>{spend('data',29);S.m.topups++;return 'Back online, R29 poorer.';}},
  {t:'Use school or library Wi-Fi',s:'Free, but it takes planning',smart:1,run:()=>{mood(-2);know(1);return 'A bit of planning, zero cost.';}},
  {t:'Keep streaming on airtime',s:'Out of bundle',run:()=>{spend('data',70);S.m.topups++;mood(2);return 'Out-of-bundle ate R70 in two episodes!';}}]});
ev('rain',{ic:'🌧️',tag:'Transport',title:'Rainy week',text:'It\'s pouring and you need extra trips for practice.',tip:'Some months simply cost more. Good relationships can save money too.',ch:[
  {t:'Pay for extra trips',s:'R40',run:()=>{spend('transport',40);return 'Dry, and R40 lighter.';}},
  {t:'Ask friends for a lift',s:'Offer R15 for petrol',smart:1,run:()=>{ if(S.rep>=45){spend('transport',15);rep(2);mood(2);return 'Your friend\'s mom said yes. Cheaper and more fun.';} spend('transport',40);mood(-2);return 'Nobody had space for you this time. You paid for the trips anyway. (Being there for friends makes them more likely to help you.)';}}]});
ev('sub',{ic:'🍿',tag:'Subscription',once:true,title:'Streaming subscription',text:'StreamZA offers a subscription: R99 a month, "cancel any time".',tip:'Subscriptions are small monthly costs that add up: R99 a month is R1,188 a year.',ch:[
  {t:'Sign up',s:'R99 every month',run:()=>{addRec({id:'stream',name:'StreamZA subscription',amt:99,kind:'sub',left:null});mood(8);rep(2);return 'Binge time! R99 now comes off every month until you cancel it at the start of a month.';}},
  {t:'Share a family account',s:'R25 a month',smart:1,run:()=>{addRec({id:'stream',name:'Shared family streaming',amt:25,kind:'sub',left:null});mood(6);return 'Smart split.';}},
  {t:'Skip it',s:'',run:()=>{mood(-2);return 'YouTube it is.';}}]});
ev('lost_phone',{ic:'😱',tag:'Emergency',once:true,when:m=>m>=5,title:'Phone stolen',text:'Your phone was snatched on the way home. You need one for school groups.',tip:'This is exactly what an emergency fund is for.',ch:[
  {t:'Buy a decent second-hand phone',s:'R600',run:()=>{emergency(600,'a replacement phone');return 'Back in touch.';}},
  {t:'Use an old family phone for now',s:'Free',run:()=>{mood(-8);rep(-3);return 'Old and slow. You miss half the group chats.';}}]});
ev('friends_treat',{ic:'🍕',tag:'Friends',weight:2,when:()=>S.rep>=70,title:'Your friends have your back',text:'Your friends are getting pizza and insist on covering you: "You\'re always there for us."',tip:'Being a good friend has real value, sometimes even money value.',ch:[
  {t:'Accept and say thanks',s:'Free',smart:1,run:()=>{mood(10);rep(2);return 'Great night, zero rand.';}},
  {t:'Pay your share anyway',s:'R60',run:()=>{spend('fun',60);mood(8);rep(5);return 'Respect earned.';}}]});

// ----- grey-area dilemmas (no single right answer)
ev('family_need',{ic:'👟',tag:'Family',when:m=>m>=2,title:'Your little brother needs school shoes',text:'His shoes are falling apart, and money is tight at home this month. Mom asks if you can help: R250.',tip:'Supporting family is a real part of many South African budgets. Plan for it as a cost, and decide what you can give without breaking your own essentials.',ch:[
  {t:'Pay the full R250',s:'',run:()=>{spend('fun',250,'the shoes');rep(10);mood(3);return 'Your brother wore them proudly. Your fun jar is empty, but you feel good.';}},
  {t:'Give R120 and help find second-hand ones',s:'',run:()=>{spend('fun',120);rep(6);know(1);return 'Together you found a good pair at the church sale.';}},
  {t:'Explain you can\'t this month',s:'',run:()=>{rep(-6);mood(-5);return 'Mom understood, but it was a hard conversation.';}}]});
ev('team_tour',{ic:'🏆',tag:'Opportunity',when:m=>m>=3&&m<=10,once:true,title:'Your team made provincials!',text:'Your netball/soccer team qualified for the provincial tournament. The tour costs R300 for transport and meals.',tip:'Not every good thing is "smart" on paper. Experiences and teamwork have value, and so does finding creative ways to pay for them.',ch:[
  {t:'Pay and go',s:'R300',run:()=>{spend('fun',300,'the tour');mood(14);rep(6);return 'You played your heart out. Memories for life.';}},
  {t:'Organise a team car wash to fund it',s:'R100 + a weekend',run:()=>{spend('fun',100);rep(8);know(1);mood(8);return 'The car wash raised most of the money, and the team got closer.';}},
  {t:'Stay home and save',s:'',run:()=>{mood(-10);rep(-5);return 'You saved R300, but watching the photos come in was tough.';}}]});
ev('gogo_ill',{ic:'🏥',tag:'Family',once:true,when:m=>m>=4,title:'Gogo is in hospital',text:'The family is collecting R150 each for transport to visit her in another town.',tip:'Emergencies aren\'t only about you. An emergency fund lets you show up for people you love.',ch:[
  {t:'Contribute R150 and go',s:'',run:()=>{emergency(150,'the trip');rep(8);mood(4);return 'Gogo squeezed your hand and smiled. Worth every cent.';}},
  {t:'Send R50 and a voice note',s:'',run:()=>{spend('fun',50);rep(2);mood(-2);return 'She loved the voice note, though you wish you\'d been there.';}},
  {t:'You can\'t afford it right now',s:'',run:()=>{rep(-5);mood(-8);return 'You stayed home and felt awful about it.';}}]});
ev('shift_vs_study',{ic:'⏰',tag:'Trade-off',when:m=>m===5||m===10,title:'Extra shift or study time?',text:'You\'re offered an extra R200 shift on Saturday, the day before a big test.',tip:'Time is a resource too. Sometimes the best investment isn\'t money.',ch:[
  {t:'Take the shift',s:'+R200 savings',run:()=>{add('savings',200);know(-1);if(chance(.4))S.flags.wingIt=true;return 'R200 richer, but you walked into the test underprepared.';}},
  {t:'Study instead',s:'',run:()=>{know(3);mood(2);return 'You aced the test.';}},
  {t:'Ask to do the shift next week',s:'',run:()=>{ if(S.rep>=50){know(2);add('savings',200);return 'Your boss agreed! You studied AND earned R200.';} know(2);return 'Your boss said no, but at least you studied.';}}]});

// ----- getting out of debt
ev('debt_help',{ic:'🧭',tag:'Recovery',seedOnly:true,title:'A way out of debt',text:()=>`You owe about ${R(debtTotal())}${S.m.shortfall?' and couldn\'t cover all of this month\'s commitments':''}. Ms Mokoena from the school money club offers to help you make a plan.`,tip:'You climb out of debt with a plan: stop new borrowing, pay a fixed amount each month, and protect your essentials.',ch:[
  {t:'Make a repayment plan',s:'Spread what you owe over 4 months, no extra interest',smart:1,run:()=>{const tot=S.owedFriend+S.owedShark; if(tot<=0){know(2);return 'You map out your instalments and promise yourself no new borrowing.';} const amt=Math.ceil(tot/4/10)*10; S.owedFriend=0;S.owedShark=0; addRec({id:'plan',name:'Repayment plan',amt,kind:'debt',left:4}); S.flags.usedPlan=true; know(3); mood(4); return `Done: ${R(amt)} a month for 4 months, and no more surprise repayments. You can breathe again.`;}},
  {t:'Sell something you don\'t use',s:'+R250',run:()=>{add('fun',250);mood(-4);return 'You sold an old speaker and some clothes for R250. Painful, but it helps.';}},
  {t:'Ask family for help',s:'Only once a year',run:()=>{ if(S.flags.familyHelp){mood(-3);return 'Your family already helped this year and can\'t again.';} S.flags.familyHelp=true; add('fun',200); rep(-3); mood(-2); return 'Your aunt gives you R200, plus a long talk about budgeting.';}},
  {t:'Ignore it for now',s:'',run:()=>{mood(-4);return 'The debt is still there next month.';}}]});

// ----- seasonal
ev('stationery',{ic:'✏️',tag:'Back to school',once:true,when:m=>m===1,weight:9,title:'Back-to-school list',text:'You need a scientific calculator, exercise books and pens.',tip:'Plan for known costs in advance. January is always expensive!',ch:[
  {t:'Buy everything new',s:'R220',run:()=>{spend('fun',220,'stationery');return 'All set, and very shiny.';}},
  {t:'Second-hand calculator + basics',s:'R120',smart:1,run:()=>{spend('fun',120,'stationery');know(1);return 'Same marks, less money.';}},
  {t:'Borrow your cousin\'s old calculator',s:'R50 for books',run:()=>{spend('fun',50);if(chance(.4)){seed(2,'calc_back');}return 'Family hand-me-downs for the win.';}}]});
ev('calc_back',{ic:'🧮',tag:'Consequence',seedOnly:true,title:'Your cousin needs the calculator back',text:'Your cousin needs their calculator for exams. You need one too.',tip:'Borrowing saves money now, but it may only delay the cost.',ch:[
  {t:'Buy a second-hand one',s:'R120',run:()=>{spend('fun',120);return 'Sorted.';}},
  {t:'Share with a classmate',s:'Free',run:()=>{mood(-4);rep(2);return 'Awkward in tests, but it works.';}}]});
ev('easter',{ic:'🐣',tag:'Holiday',once:true,when:m=>m===4,weight:6,title:'Easter holiday trip',text:'Your friends are taking a day trip to the dam over Easter.',tip:'Holidays come every year. Saving a little each month makes them stress-free.',ch:[
  {t:'Go',s:'R180',run:()=>{spend('fun',180);mood(12);rep(6);return 'Sun, water and memories.';}},
  {t:'Join for the braai only',s:'R60',smart:1,run:()=>{spend('fun',60);mood(7);rep(3);return 'Good vibes at a lower price.';}},
  {t:'Stay home',s:'',run:()=>{mood(-6);rep(-4);return 'Quiet holiday.';}}]});
ev('exams',{ic:'📚',tag:'Exams',when:m=>m===6||m===11,weight:6,title:'Exam season',text:'You need online past papers and study videos.',tip:'Some spending is an investment in yourself.',ch:[
  {t:'Buy a 2GB study bundle',s:'R99',run:()=>{spend('data',99);know(3);mood(2);return 'Studied hard and felt ready.';}},
  {t:'Study at the library on free Wi-Fi',s:'Free, but takes hours',smart:1,run:()=>{know(3);mood(-3);rep(-2);return 'Free and focused, though you missed hanging out.';}},
  {t:'Wing it',s:'',run:()=>{mood(-10);S.flags.wingIt=true;return 'Stressful exam week… your marks took a knock.';}}]});
ev('holiday_job',{ic:'🧽',tag:'Earn',when:m=>m===7||m===12,weight:6,title:'Holiday job',text:'A car wash offers holiday work for two weeks. Your friends are planning a trip at the same time.',tip:'Earning more is the other half of budgeting. Sometimes it means trade-offs.',ch:[
  {t:'Take the job, save the pay',s:'',smart:1,run:()=>{const pay=S.flags.reference?600:450;add('savings',pay);mood(-4);rep(-3);return `You earned ${R(pay)}${S.flags.reference?' (your reference letter got you a better rate!)':''}, all into savings.`;}},
  {t:'Take the job, split the pay',s:'',run:()=>{const pay=S.flags.reference?600:450;add('savings',pay/2);add('fun',pay/2);mood(1);return `Earned ${R(pay)}, half saved and half to enjoy.`;}},
  {t:'Go on the trip',s:'R150',run:()=>{spend('fun',150);mood(12);rep(8);return 'Best holiday ever.';}}]});
ev('festive',{ic:'🎄',tag:'Festive',once:true,when:m=>m===12,weight:9,title:'Festive season',text:'Everyone\'s buying gifts and planning a big December day out.',tip:'December spending pressure is real. A festive budget avoids a broke January.',ch:[
  {t:'Gifts for everyone + day out',s:'R400',run:()=>{spend('fun',400);mood(14);rep(8);return 'Generous… and January-you will notice.';}},
  {t:'Small gifts + family braai',s:'R150',smart:1,run:()=>{spend('fun',150);mood(10);rep(4);return 'Warm, festive and on budget.';}},
  {t:'Homemade gifts only',s:'R40',run:()=>{spend('fun',40);mood(6);rep(5);return 'Creative and heartfelt.';}}]});
ev('bday',{ic:'🎁',tag:'Income',once:true,when:m=>m===S.birthday,weight:9,title:'Happy birthday!',text:'Family sends you R250 in birthday money.',tip:'Unexpected money is a great chance to boost savings. Splitting it lets you enjoy some too.',ch:[
  {t:'Spend it all',s:'+R250 fun',run:()=>{add('fun',250);mood(10);return 'Birthday treat!';}},
  {t:'Split 50/50',s:'+R125 savings, +R125 fun',smart:1,run:()=>{add('savings',125);add('fun',125);mood(7);return 'Best of both.';}},
  {t:'Save it all',s:'+R250 savings',run:()=>{add('savings',250);mood(2);return 'Goal getter!';}}]});
ev('powercut',{ic:'🕯️',tag:'Load-shedding',when:m=>S.yearType==='loadshedding'&&[3,6,9,11].includes(m),weight:6,title:'Stage 6 load-shedding',text:'Power cuts every evening during a test week. Your phone dies and you can\'t study at night.',tip:'Some costs protect your future: your marks are worth money later.',ch:[
  {t:'Buy a power bank',s:'R150',run:()=>{spend('fun',150);know(1);return 'Charged and studying.';}},
  {t:'Study at the library after school',s:'Free',smart:1,run:()=>{know(2);mood(-3);return 'Long days, but your marks held up.';}},
  {t:'Hope for the best',s:'',run:()=>{mood(-6);S.flags.wingIt=true;return 'Your test marks dropped.';}}]});
ev('bursary',{ic:'🎓',tag:'Opportunity',once:true,when:m=>m===10,weight:9,title:'Bursary applications are open',text:'A real foundation offers R500 study awards to learners with good marks and strong money knowledge. Applying takes a weekend of work.',tip:'Knowledge pays. The habits you build all year count here.',ch:[
  {t:'Apply',s:'Uses your knowledge 🧠 and marks',run:()=>{ if(S.know>=10&&!S.flags.wingIt){add('savings',500);moment('bursary');xp(60);mood(10);return `🎉 You won R500! Your knowledge (🧠 ${S.know}) and marks impressed the panel.`;} mood(-3);return `Not selected this time. ${S.flags.wingIt?'Skipping study hurt your marks.':''} You needed more knowledge (🧠 ${S.know} of 10).`;}},
  {t:'Too much effort',s:'',run:()=>{return 'Maybe next year.';}}]});

// ----- consequences (only appear via seeds)
ev('repair_fail',{ic:'💥',tag:'Consequence',seedOnly:true,title:'The cheap repair failed',text:'The screen from the taxi-rank repair stopped working. No guarantee.',tip:'Cheap can be expensive. Paying for quality once can cost less than paying twice.',ch:[
  {t:'Proper repair this time',s:'R250',run:()=>{emergency(250,'the repair');return 'Paid twice for one screen. Lesson learnt.';}},
  {t:'Live with it',s:'',run:()=>{mood(-8);return 'Half your screen is black.';}}]});
ev('cousin_return',{ic:'🤝',tag:'Consequence',seedOnly:true,title:'Your cousin is back',text:'Remember the money you lent your cousin?',tip:'Lending can strengthen relationships, but only lend what you can afford to lose.',ch:[
  {t:'See what happens',s:'',run:()=>{ if(S.flags.cousin==='half'){add('fun',40);rep(3);return 'Your cousin paid back the R40 and says thanks.';}
     const r=Math.random(); if(r<0.45){add('fun',150);rep(4);return 'Your cousin got a job and paid back R150: the R100 plus a "thank you" R50!';}
     if(r<0.75){add('fun',50);return 'Your cousin paid back R50 and promised the rest "soon".';}
     rep(-2);mood(-4);return 'Your cousin asks to borrow more and never mentions the R100. You say no.';}}]});
ev('lonely',{ic:'😔',tag:'Consequence',seedOnly:true,title:'Left out',text:'You notice your friends made plans without you again.',tip:'Money decisions affect relationships. Balance saving with showing up.',ch:[
  {t:'Plan a cheap hangout at yours',s:'R40 snacks',smart:1,run:()=>{spend('fun',40);rep(15);mood(6);return 'Everyone came. It felt good to be the host.';}},
  {t:'Shrug it off',s:'',run:()=>{mood(-10);rep(-3);return 'A lonely weekend.';}}]});
ev('reference',{ic:'✉️',tag:'Reward',seedOnly:true,title:'A reference letter',text:'The family you tutored was so happy they wrote you a reference letter for future jobs.',tip:'Reliability builds a reputation, and reputation brings opportunities.',ch:[
  {t:'Nice!',s:'',run:()=>{S.flags.reference=true;rep(5);know(1);return 'Holiday jobs will now pay you more.';}}]});
ev('shark_again',{ic:'🦈',tag:'Loan shark',seedOnly:true,timed:true,title:'"Need another one?"',text:'The mashonisa is back: "You paid well last time. Take R300 now, pay R450 next month."',tip:'Loan sharks rely on repeat borrowers. Each loan makes the next month tighter.',ch:[
  {t:'Take it',s:'Pay back R450',run:()=>{add('fun',300);S.owedShark+=450;mood(3);seed(1,'shark_again');return 'Cash now… and a bigger hole next month.';}},
  {t:'No. Break the cycle',s:'',smart:1,run:()=>{know(2);return 'Hard, but you\'re out of the trap.';}}]});

// ----- earning & business
ev('tutor',{ic:'🧑‍🏫',tag:'Earn',once:true,when:m=>m>=2&&m<=8,title:'Tutoring gig',text:'A neighbour asks you to help their Grade 7 child with maths: R150 a month for 3 months, every Saturday morning.',tip:'Your skills can earn money. Regular income makes budgeting easier.',ch:[
  {t:'Yes!',s:'+R150 a month for 3 months',smart:1,run:()=>{addRec({id:'tutor',name:'Tutoring income',amt:150,kind:'income',left:3});rep(-2);seed(4,'reference');return 'Deal! R150 arrives at the start of each of the next 3 months. (You\'ll miss some Saturday hangouts.)';}},
  {t:'No time',s:'',run:()=>'Maybe next time.'}]});
ev('sweets',{ic:'🍬',tag:'Hustle',when:m=>m>=2&&!S.flags.biz,title:'Sell sweets at school?',text:'Buy R100 of sweets wholesale and resell them at break.',tip:'A business has costs and risks. Profit = sales − costs.',ch:[
  {t:'Go for it',s:'R100 stock',run:()=>{spend('fun',100);const sold=pick([60,140,180,200]);add('fun',sold);mood(sold>100?4:-3);return sold>100?`Sold out! ${R(sold)} in sales, so ${R(sold-100)} profit.`:`Slow week, only ${R(sold)} in sales. A loss of ${R(100-sold)}.`;}},
  {t:'Not for me',s:'',run:()=>'Fair enough.'}]});
ev('biz_start',{ic:'🏪',tag:'Business',once:true,weight:6,when:m=>m>=2&&m<=6&&(CH().biz||levelIdx(P.xp)>=3),title:'Start a real business?',text:'You could run a proper snack stall at school every day. Starter stock and a cooler box cost R200.',tip:'A business can grow your income, but it takes money upfront and comes with risks.',ch:[
  {t:'Start it',s:'R200 startup',run:()=>{spend('fun',200,'starting the business');addRec({id:'biz',name:'Snack stall profit',amt:120,kind:'income',left:null});S.flags.biz=1;seed(2,'biz_grow');know(2);return 'You\'re in business! About R120 profit will arrive each month.';}},
  {t:'Not now',s:'',run:()=>'Maybe later.'}]});
ev('biz_grow',{ic:'📦',tag:'Business',seedOnly:true,title:'Your stall is popular!',text:'You sell out by second break most days. How do you grow?',tip:'Growth needs investment. Partners share the work and the profit.',ch:[
  {t:'Buy bulk stock',s:'R300 now, +R100 profit a month',run:()=>{spend('fun',300,'bulk stock');const b=getRec('biz');if(b)b.amt+=100;know(1);seed(2,'biz_comp');return 'Bigger stock, bigger profits.';}},
  {t:'Partner with a friend',s:'Free, +R60 profit a month',smart:1,run:()=>{const b=getRec('biz');if(b)b.amt+=60;rep(6);seed(2,'biz_comp');return 'Two of you now, and more sales.';}},
  {t:'Stay small',s:'',run:()=>{seed(2,'biz_comp');return 'Steady as she goes.';}}]});
ev('biz_comp',{ic:'⚔️',tag:'Business',seedOnly:true,title:'A competitor appears',text:'Another learner starts selling cheaper snacks right next to your stall.',tip:'Competition is normal. Compete on value, not just price.',ch:[
  {t:'Cut your prices',s:'',run:()=>{const b=getRec('biz');if(b)b.amt=Math.max(40,b.amt-50);return 'You kept your customers, with smaller profits.';}},
  {t:'Better service + combo deals',s:'Risky',smart:1,run:()=>{const b=getRec('biz');know(2);if(chance(.6)){if(b)b.amt+=40;return 'Customers love your combos. Profit is up!';} if(b)b.amt=Math.max(40,b.amt-60);return 'It didn\'t catch on. Profit dropped.';}},
  {t:'Close the business',s:'Sell leftover stock',run:()=>{S.recurring=S.recurring.filter(r=>r.id!=='biz');S.flags.biz=0;add('fun',100);return 'You sold the stock for R100 and closed up.';}}]});

// ----- investing
ev('fund_intro',{ic:'📊',tag:'Investing',once:true,when:m=>m>=2&&m<=4,weight:6,title:'Your uncle on investing',text:'Your uncle explains the SunGrow Index Fund: you own a tiny slice of many companies. It goes up and down month to month, but over years it tends to grow.',tip:'Index funds spread risk across many companies. They\'re for long-term money, not money you need next month.',ch:[
  {t:'Open it and invest R100 from savings',s:'',smart:1,run:()=>{S.inv.fundOn=true;know(2);const t=invFromSav('fund',100);return t?`You invested ${R(t)}. Manage it at month-end.`:'Fund opened, but your savings are empty.';}},
  {t:'Open it, invest later',s:'',run:()=>{S.inv.fundOn=true;know(1);return 'Fund opened. Manage it at month-end.';}},
  {t:'Not interested',s:'',run:()=>'Okay. The fund stays closed this year.'}]});
ev('savacct',{ic:'🏦',tag:'Saving',once:true,when:m=>m>=2&&m<=6,title:'Savings account',text:'SunBank offers a youth savings account that pays 4% interest a year on your savings jar.',tip:'Interest is money the bank pays you for keeping money there.',ch:[
  {t:'Open it',s:'Free',smart:1,run:()=>{S.inv.savAcct=true;know(1);return 'Your savings jar now earns interest every month.';}},
  {t:'Keep cash at home',s:'',run:()=>'Cash earns nothing, and inflation slowly eats it.'}]});
ev('fd',{ic:'🔒',tag:'Investing',once:true,when:m=>m>=3&&m<=7,title:'Fixed deposit offer',text:'Lock money away for 6 months at 7% a year. You can\'t touch it until then, not even for your goal.',tip:'Higher interest often means less access. Only lock away money you won\'t need.',ch:[
  {t:'Lock R300 from savings',s:'',run:()=>{if(S.jars.savings<=0)return 'Not enough savings.';const t=invFromSav('fd',300);S.inv.fdMature=S.month+6;know(1);return `${R(t)} locked until the end of ${MONTHS[Math.min(11,S.month+5)]}.`;}},
  {t:'Lock R150',s:'',smart:1,run:()=>{if(S.jars.savings<=0)return 'Not enough savings.';const t=invFromSav('fd',150);S.inv.fdMature=S.month+6;know(1);return `${R(t)} locked. A balanced move.`;}},
  {t:'No thanks',s:'',run:()=>'Keeping your savings flexible.'}]});
ev('coin',{ic:'🪙',tag:'Hype',once:true,when:m=>m>=4&&m<=8,title:'HypeCoin is everywhere',text:'Everyone on TikTok is buying HypeCoin. "It went up 80% last month!"',tip:'Past jumps don\'t promise future ones. Only risk money you can afford to lose.',ch:[
  {t:'Buy R300 from savings',s:'',run:()=>{S.inv.coinOn=true;const t=invFromSav('coin',300);mood(4);return t?`You own ${R(t)} of HypeCoin. Strap in.`:'No savings to buy with.';}},
  {t:'Buy just R50 to learn',s:'',smart:1,run:()=>{S.inv.coinOn=true;const t=invFromSav('coin',50);know(1);return t?'A small, affordable experiment.':'No savings to buy with.';}},
  {t:'Stay out',s:'',run:()=>'Not your thing.'}]});

// ----- scams (timed!)
function scamEv(id,o){ev(id,Object.assign({tag:'Scam alert',timed:true},o));}
scamEv('scam_prize',{ic:'📱',title:'"You WON R5,000!"',text:'An SMS: "Congrats! Send R50 airtime to claim your R5,000 prize. Offer ends in 5 minutes!"',tip:'If you must pay to receive a prize, it\'s a scam.',ch:[
  {t:'Send R50 airtime quickly',s:'',run:()=>{spend('data',50);S.scamLost+=50;mood(-6);return 'No prize. It was a scam.';}},
  {t:'Delete and block',s:'',smart:1,run:()=>{S.scamsSpotted++;card('scam_prize');know(1);return 'Spotted it!';}}]});
scamEv('scam_bank',{tier:2,ic:'🏦',title:'"SunBank: account BLOCKED"',text:'"Your account is blocked. Verify NOW at sunbank-verify.net with your card number and PIN or lose access."',tip:'Banks never ask for your PIN. Check in the official app or call the number on your card.',ch:[
  {t:'Click and verify',s:'',run:()=>{const t=Math.min(Math.max(0,S.jars.savings),400);S.jars.savings-=t;S.scamLost+=t;mood(-12);return t?`They took ${R(t)} from your savings. Report it to the bank right away!`:'Your savings were empty, but they have your card details. You had to cancel your card.';}},
  {t:'Check in the official app',s:'',smart:1,run:()=>{S.scamsSpotted++;card('scam_bank');know(1);return 'Your account was fine. It was phishing.';}}]});
scamEv('scam_otp',{tier:2,ic:'📞',when:m=>m>=3,title:'Call from "the fraud department"',text:'"Hi, this is SunBank fraud. We stopped a suspicious payment. Read me the OTP we just sent so we can cancel it. Quickly please!"',tip:'An OTP is a key to your account. Nobody legit ever asks for it.',ch:[
  {t:'Read them the OTP',s:'',run:()=>{const t=Math.min(Math.max(0,S.jars.savings),500);S.jars.savings-=t;S.scamLost+=t;mood(-12);return t?`${R(t)} disappeared from your savings. The "bank" was a scammer.`:'Nothing to steal, luckily, but you had to replace your card.';}},
  {t:'Hang up and call the bank yourself',s:'',smart:1,run:()=>{S.scamsSpotted++;card('scam_otp');know(1);return 'The real bank confirmed: it was a scam.';}}]});
scamEv('scam_club',{tier:2,ic:'📈',when:m=>m>=3,title:'"30% a week" investment club',text:'A WhatsApp group promises 30% returns EVERY WEEK. "Only 3 spots left today!"',tip:'Returns that high are a Ponzi scheme. It collapses and most people lose everything.',ch:[
  {t:'Join with R200',s:'',run:()=>{spend('fun',200);S.scamLost+=200;mood(-8);return 'R60 "profit" in week one… then the admin vanished.';}},
  {t:'Leave and warn your friends',s:'',smart:1,run:()=>{S.scamsSpotted++;card('scam_club');rep(3);know(1);return 'Two weeks later it collapsed. You dodged it and saved your friends too.';}}]});
scamEv('scam_shop',{ic:'🛒',title:'Sneakers for R250?!',text:'An Instagram shop sells R1,800 sneakers for R250. EFT only, "last pair!"',tip:'Too cheap + EFT only + no reviews = fake shop.',ch:[
  {t:'Pay R250 before they\'re gone',s:'',run:()=>{spend('fun',250);S.scamLost+=250;mood(-8);return 'The parcel never came.';}},
  {t:'Check the reviews first',s:'',smart:1,run:()=>{S.scamsSpotted++;card('scam_shop');know(1);return 'Zero real reviews and a brand-new page. Scam avoided.';}}]});
scamEv('scam_family',{ic:'💬',title:'"It\'s me, new number"',text:'"Hey it\'s me, lost my phone. Please send R200 urgently, I\'ll explain later. Don\'t call, can\'t talk."',tip:'Always call the person on their old number before sending money.',ch:[
  {t:'Send R200',s:'',run:()=>{spend('fun',200);S.scamLost+=200;mood(-8);return 'Your real cousin had no idea what you were talking about.';}},
  {t:'Call their old number first',s:'',smart:1,run:()=>{S.scamsSpotted++;card('scam_family');know(1);return 'They were fine. Scam spotted.';}}]});
scamEv('scam_job',{tier:2,ic:'💼',when:m=>m>=4,title:'Holiday packing job: R8,000 a month!',text:'"No experience needed! Pay R250 registration today to secure your spot."',tip:'Real jobs pay you. If you must pay to get hired, it\'s a scam.',ch:[
  {t:'Pay R250 to secure it',s:'',run:()=>{spend('fun',250);S.scamLost+=250;mood(-8);return 'The "company" stopped replying.';}},
  {t:'Ignore it',s:'',smart:1,run:()=>{S.scamsSpotted++;card('scam_job');know(1);return 'Spotted: a fake job.';}}]});
scamEv('scam_bursary',{tier:2,ic:'🎓',when:m=>m>=6,title:'"You\'ve been AWARDED R40,000!"',text:'An email from bursaryoffice2026@gmail.com: send your ID copy, bank details and a R150 admin fee to receive your bursary.',tip:'Real bursaries have an application process and never charge fees.',ch:[
  {t:'Send the R150 and details',s:'',run:()=>{spend('fun',150);S.scamLost+=150;mood(-8);return 'No bursary, and now scammers have your ID.';}},
  {t:'Delete it',s:'',smart:1,run:()=>{S.scamsSpotted++;card('scam_bursary');know(1);return 'Spotted: you never applied, and it\'s a Gmail address.';}}]});

scamEv('scam_mule',{tier:3,ic:'🧳',title:'"Easy R300, no work"',text:'A stranger on Instagram: "We\'ll send R2,000 to your bank account. Send R1,700 on to our partner and keep R300. Lots of students do it!"',tip:'This is called being a "money mule": criminals move stolen money through your account. Your account can be frozen and you can get into serious legal trouble.',ch:[
  {t:'Do it, it\'s easy money',s:'',run:()=>{const t=Math.min(Math.max(0,S.jars.savings),300);S.jars.savings-=t;S.scamLost+=300;mood(-15);rep(-8);return 'The R2,000 was stolen money. The bank froze your account and took back more than the R300, and you had to explain everything to your parents and the bank.';}},
  {t:'Refuse and report the account',s:'',smart:1,run:()=>{S.scamsSpotted++;card('scam_mule');know(2);return 'You reported it. The page was part of a money-mule ring targeting students.';}}]});
scamEv('scam_simswap',{tier:3,ic:'📵',title:'"No service"… and strange messages',text:()=>`Your phone suddenly shows "No service". Then a friend messages your mom: "Is ${CH().name} okay? They're asking everyone for money on WhatsApp."`,tip:'A sudden "No service" can mean a SIM swap: criminals move your number to their SIM to get your OTPs. Act fast: freeze your bank account and call your network.',ch:[
  {t:'Wait for the signal to come back',s:'',run:()=>{const t=Math.min(Math.max(0,S.jars.savings),500);S.jars.savings-=t;S.scamLost+=t;mood(-12);return t?`By evening ${R(t)} had left your savings using OTPs sent to "your" number.`:'Luckily your savings were empty, but your WhatsApp was used to scam friends.';}},
  {t:'Use a family phone: freeze your bank app and call your network',s:'',smart:1,run:()=>{S.scamsSpotted++;card('scam_simswap');know(2);return 'Your network reversed the SIM swap and your money was safe.';}}]});

// ----- debt
ev('bnpl',{ic:'💳',tag:'Credit',once:true,title:'Buy now, pay later',text:'A jacket you love costs R800. Pay R0 now, then R200 a month for 4 months.',tip:'Buy now, pay later is borrowing. It shrinks your future budgets.',ch:[
  {t:'Sign up',s:'R200 a month × 4',run:()=>{addRec({id:'bnpl',name:'Jacket instalment',amt:200,kind:'debt',left:4});S.bnplUsed=true;mood(12);rep(4);return 'Looking good! R200 comes off each month\'s budget for 4 months.';}},
  {t:'Save up for it',s:'',smart:1,run:()=>{mood(-2);know(1);return 'Patience. No debt following you.';}}]});
ev('shark',{ic:'🦈',tag:'Loan shark',timed:true,when:m=>m>=2,title:'A mashonisa offers a loan',text:'"Need cash? Take R200 now, pay back R300 next month. Decide now!"',tip:'R200 → R300 is 50% interest in ONE month. Loan sharks trap people in debt.',ch:[
  {t:'Take the R200',s:'Pay back R300 next month',run:()=>{add('fun',200);S.owedShark+=300;S.sharkUsed=true;S.m.shark=true;mood(4);seed(1,'shark_again');return 'Quick cash… but you owe R300 next month.';}},
  {t:'No thanks',s:'',smart:1,run:()=>{know(1);return 'Smart. That\'s a 50% debt trap.';}}]});

/* =========================================================
   CHALLENGES
   ========================================================= */
const CHALLENGES=[
  {id:'save20',t:'Grow your savings by at least 20% of this month\'s income',check:()=>S.jars.savings+S.m.movedToInv-S.m.savStart>=0.2*S.m.income},
  {id:'fun150',t:'Spend less than R150 from your Fun jar',check:()=>S.m.funSpent<150},
  {id:'noraid',t:'Don\'t dip into your savings',check:()=>S.m.raided===0},
  {id:'notop',t:'No extra data top-ups',check:()=>S.m.topups===0},
  {id:'nodebt',t:'End the month owing nobody',check:()=>S.owedFriend===0&&S.owedShark===0},
  {id:'rep60',t:'Keep your reputation 🤝 at 60 or higher',check:()=>S.rep>=60}
];

/* =========================================================
   MONTH LIFECYCLE
   ========================================================= */
function startMonth(){
  seedRng('m'+S.month);
  const m=S.month, C=CH(), news=[], out=[]; let income=0;
  S.mStart=Date.now();
  if(m>1) mood((55-S.happy)*0.3);
  let pocket=C.pocket+M().pocket;
  if(m===S.payCut){pocket=Math.max(0,pocket-150);news.push([C.pocketLabel+' (cut: home expenses went up)',pocket]);}
  else if(S.yearType==='recession'&&m===S.payCut2){pocket=Math.max(0,pocket-100);news.push([C.pocketLabel+' (cut again: tough economy)',pocket]);}
  else news.push([C.pocketLabel,pocket]);
  income+=pocket;
  let vals=C.side.vals(m).slice();
  if(S.mode==='hard') vals=vals.concat([0,50]);
  if(S.mode==='easy') vals=vals.map(v=>Math.max(v,150));
  let side=pick(vals); if(S.yearType==='boom') side=r5(side*1.25);
  const avg=vals.reduce((a,b)=>a+b,0)/vals.length;
  news.push([C.side.label+(side>avg*1.15?' (busy month!)':side<avg*0.85?' (slow month)':''),side]); income+=side;
  if(m===12){news.push(['Festive gifts from family',300]);income+=300;}
  if(S.bonusNext){news.push(['Challenge reward from Gogo',S.bonusNext]);income+=S.bonusNext;S.bonusNext=0;}
  S.recurring.forEach(r=>{if(r.kind==='income'){news.push([r.name,r.amt]);income+=r.amt;if(r.left!==null)r.left--;}});
  let pool=income;
  const hh=C.household+(S.mode==='hard'?100:0);
  if(hh){out.push(['Household contribution (electricity & groceries)',-hh]);pool-=hh;}
  S.recurring.forEach(r=>{ if(r.kind==='debt'){out.push([r.name+` (${r.left} left)`,-r.amt]);pool-=r.amt;r.left--;} if(r.kind==='sub'){out.push([r.name,-r.amt]);pool-=r.amt;} });
  if(S.owedFriend){out.push(['Paying back your friend',-S.owedFriend]);pool-=S.owedFriend;S.owedFriend=0;}
  if(S.owedShark){out.push(['Paying back the mashonisa',-S.owedShark]);pool-=S.owedShark;S.owedShark=0;}
  const flLog=(S.fl&&typeof FLH!=='undefined')?FLH.service(S.fl,()=>Math.max(0,pool),n=>{pool-=n;out.push(['Loan repayment',-Math.round(n)]);}):[];
  S.recurring=S.recurring.filter(r=>r.left===null||r.left>0);
  const priceNews=[];
  if(m===4) priceNews.push(`🚌 Transport went up: now ${R(taxiFare(4))} a week.`);
  if(m===7&&lunch(7)!==lunch(6)) priceNews.push(`🍔 Food prices rose: lunch is now ${R(lunch(7))} a week.`);
  if(m===8) priceNews.push(`📶 Data bundles went up: monthly is now ${R(planPrice('monthly',8))}.`);
  if(m===10&&taxiFare(10)!==taxiFare(9)) priceNews.push(`🚌 Another transport increase: ${R(taxiFare(10))} a week.`);
  if(S.yearType==='recession'&&m===4) priceNews.push('🌧️ Tough economy: prices jumped about 10% across the board.');
  if(m===S.crash) priceNews.push('📉 Markets are nervous this month. Watch your investments.');
  const challenge=pick(CHALLENGES.filter(c=>c.id!==(S.lastChallenge||'')));
  S.lastChallenge=challenge.id;
  S.m={income,pool,news,out,priceNews,challengeId:challenge.id,accepted:false,declined:false,funSpent:0,raided:0,topups:0,savStart:S.jars.savings,movedToInv:0,shark:false,shortfall:Math.max(0,-pool)};
  S.week=1; S.step='news';
  S.alloc=Object.assign({},S.jars);
  if(pool<0){
    let need=-pool;
    for(const k of ['fun','food','data','transport','savings']){const t=Math.min(Math.max(0,S.alloc[k]),need);S.alloc[k]-=t;need-=t;if(k==='savings'&&t>0){S.m.raided+=t;S.raidTotal+=t;}}
    if(need>0) S.owedFriend+=need;
    S.jars=Object.assign({},S.alloc); S.m.savStart=S.jars.savings; S.m.pool=0;
  }
  flLog.forEach(l=>S.notes.push(l));
  S.allocMinSav=S.alloc.savings;
  S.allocTotal=Object.values(S.alloc).reduce((a,b)=>a+b,0)+Math.max(0,pool);
  if(m>=2&&(debtTotal()>=150||S.m.shortfall>=100)&&(!S.flags.debtHelpAt||m-S.flags.debtHelpAt>=3)){ S.seeds.push({m,id:'debt_help'}); S.flags.debtHelpAt=m; }
  buildDeck();
  S.xpMonth=0; S.pendCards=[]; S.pendMoments=[];
  S.snap=null; S.snap=snapshot();
}
function chal(){return CHALLENGES.find(c=>c.id===S.m.challengeId);}
function buildDeck(){
  const m=S.month;
  const due=S.seeds.filter(x=>x.m===m).map(x=>x.id); S.seeds=S.seeds.filter(x=>x.m!==m);
  const lv=levelIdx(P.xp);
  const tierOk=e=>!e.tier||e.tier===1||(e.tier===2&&(lv>=1||m>=4))||(e.tier===3&&lv>=2);
  const ok=e=>e.when(m)&&tierOk(e)&&!(e.once&&S.used.includes(e.id));
  const pool=Object.values(E).filter(e=>!e.seedOnly&&ok(e));
  const deck=due.filter((id,i)=>due.indexOf(id)===i);
  pool.filter(e=>e.weight>=6&&!deck.includes(e.id)).forEach(e=>deck.push(e.id));
  const weighted=[];
  pool.forEach(e=>{ if(deck.includes(e.id)||S.recent.includes(e.id)) return;
    let w=e.weight; if(e.tag==='Emergency'&&S.mode==='hard') w+=1; if(e.tag==='Emergency'&&S.mode==='easy') w=Math.max(0,w-1);
    for(let i=0;i<w;i++) weighted.push(e.id); });
  // scams: at most 1 a month (2 on Hard), and some months have none
  const cap=S.mode==='hard'?2:(chance(S.mode==='easy'?0.55:0.75)?1:0);
  let scams=deck.filter(id=>E[id].tag==='Scam alert').length;
  while(deck.length<5&&weighted.length){
    const id=pick(weighted); for(let i=weighted.length-1;i>=0;i--) if(weighted[i]===id) weighted.splice(i,1);
    if(E[id].tag==='Scam alert'){ if(scams>=cap) continue; scams++; }
    deck.push(id);
  }
  for(let i=deck.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
  S.deck=deck;
  const per=[1,1,1,1]; for(let i=4;i<deck.length;i++) per[Math.floor(rnd()*4)]++;
  if(deck.length<4) for(let i=deck.length;i<4;i++) per[i]=0;
  S.perWeek=per; S.recent=deck.slice();
}
function weekCosts(){
  const m=S.month, items=[];
  items.push(['🚌 '+CH().taxiLabel,'transport',taxiFare(m)]);
  items.push(['🍔 School lunch','food',lunch(m)]);
  const p=PLANS[S.plan];
  if(p.per==='week') items.push(['📶 '+p.n,'data',planPrice(S.plan,m)]);
  else if(S.week===1) items.push(['📶 '+p.n+' (whole month)','data',planPrice(S.plan,m)]);
  return items;
}
function payWeek(){
  weekCosts().forEach(i=>spend(i[1],i[2],i[0].slice(3).toLowerCase()));
  mood(PLANS[S.plan].happy); if(S.jars.fun<=0) mood(-1);
  const per=S.perWeek, start=per.slice(0,S.week-1).reduce((a,b)=>a+b,0);
  S.evIdx=S.deck.slice(start,start+per[S.week-1]);
  S.step='event'; S.ev=S.evIdx.shift()||null; S.outcome=null;
  if(!S.ev) endWeek(); else render();
}
function choose(i,timedOut){
  clearTimer();
  const e=E[S.ev], c=e.ch[i];
  if(e.once&&!S.used.includes(e.id)) S.used.push(e.id);
  const L=S.evLog[e.id]||(S.evLog[e.id]=[0,0]); L[0]++; if(e.ch.some(x=>x.smart)&&!c.smart) L[1]++;
  if(c.smart) xp(5);
  if(e.tag==='Scam alert'&&c.smart) xp(5);
  S.outcome=(timedOut?'⏰ <b>You ran out of time and panicked.</b> ':'')+c.run();
  render();
}
function afterEvent(){ S.outcome=null; if(S.evIdx.length){S.ev=S.evIdx.shift();render();return;} endWeek(); }
function endWeek(){ if(S.week<4){S.week++;S.step='costs';save();render();return;} endMonth(); }
function endMonth(){
  const m=S.month, rep_=[];
  const fr=S.fundR[m-1], cr=S.coinR[m-1];
  if(S.inv.fund>0){const b=S.inv.fund;S.inv.fund=Math.max(0,b*(1+fr));rep_.push(['SunGrow Index Fund',S.inv.fund-b,fr]);}
  if(S.inv.coin>0){const b=S.inv.coin;S.inv.coin=Math.max(0,b*(1+cr));rep_.push(['HypeCoin',S.inv.coin-b,cr]);}
  if(S.inv.savAcct&&S.jars.savings>0){const i=S.jars.savings*0.04/12;S.jars.savings+=i;rep_.push(['Savings interest (4% a year)',i,0.04/12]);}
  if(S.inv.fd>0&&m>=S.inv.fdMature){const pay=S.inv.fd*(1+0.035);S.jars.savings+=pay;rep_.push(['Fixed deposit matured → savings',pay-S.inv.fd,0.035]);S.inv.fd=0;}
  // challenge
  let cOk=null;
  if(S.m.accepted){S.challengesTried++;cOk=chal().check();if(cOk){S.challengesDone++;S.bonusNext=(S.bonusNext||0)+75;mood(4);xp(15);}}
  if(S.m.funSpent<20) mood(-3);
  // stars (before goal payments)
  const st=[
    {t:'No borrowing',on:S.owedFriend===0&&!S.m.shark&&S.owedShark===0&&!(S.fl&&S.fl.debts.length)},
    {t:'Savings grew',on:S.jars.savings+S.m.movedToInv>S.m.savStart+0.5},
    {t:'Balanced life (😊 50+)',on:S.happy>=50}
  ];
  const nStars=st.filter(x=>x.on).length;
  xp(nStars*5); if(nStars===3) moment('three_star');
  // goals
  const goalNotes=[];
  goals().forEach(g=>{
    if(m===g.due&&S.goalsHit[g.id]===undefined){
      if(S.jars.savings>=g.amt){S.jars.savings-=g.amt;S.goalsHit[g.id]=true;mood(g.happy);xp(40);moment('first_goal');goalNotes.push(`${g.ic} You paid ${R(g.amt)} for the ${g.name.toLowerCase()}! 🎉`);}
      else{S.goalsHit[g.id]=false;mood(-10);goalNotes.push(`${g.ic} Not enough saved for the ${g.name.toLowerCase()} (needed ${R(g.amt)}, had ${R(S.jars.savings)}).`);}
    }
  });
  try{ (S.hByMonth||(S.hByMonth=[]))[m-1]=(typeof FLH!=='undefined'&&S.fl)?FLH.health(S.fl,baseHealth()):null; }catch(e){}
  S.monthSecs[m-1]=Math.round(Math.min(1800,(Date.now()-(S.mStart||Date.now()))/1000));
  S.m.report={rep:rep_,goalNotes,cOk,st,nStars};
  S.stars[m-1]=nStars;
  S.history[m-1]={month:m,nw:Math.round(netWorth()),happy:S.happy,income:S.m.income};
  S.history=S.history.slice(0,m);
  S.screen='monthEnd'; save(); ping('end'); render();
}
function rewind(){
  if(!S.snap||S.rewinds<=0) return;
  const left=S.rewinds-1, snap=S.snap;
  S=JSON.parse(snap); S.snap=snap; S.rewinds=left; S.screen='month'; S.notes=['⏪ You rewound to the start of '+MONTHS[S.month-1]+'. Same month, same surprises. Can you do better?'];
  save(); render();
}
function nextMonth(){
  commitMonth();
  if(S.month>=12){ finishYear(); return; }
  S.month++; startMonth(); S.screen='month'; save(); ping('start'); render();
}
function finishYear(){
  xp(50);
  const nw=netWorth(), avgH=Math.round(S.history.reduce((a,h)=>a+h.happy,0)/Math.max(1,S.history.length));
  const stars=S.stars.reduce((a,b)=>a+(b||0),0);
  const g1=S.goalsHit.g1===true, g2=S.goalsHit.g2===true;
  if(g1&&g2) moment('both_goals');
  if(stars>=30) moment('star_30');
  if(S.challengesDone>=6) moment('challenge_6');
  if(!S.bnplUsed&&!S.sharkUsed) moment('debt_free');
  if(S.flags.biz&&getRec('biz')) moment('biz_owner');
  if(S.flags.usedPlan&&nw>0) moment('comeback');
  if(S.mode==='hard'&&g1&&g2) moment('hard_win');
  if(!P.chars.includes(S.charId)) P.chars.push(S.charId);
  if(Object.keys(CHARS).every(c=>P.chars.includes(c))) moment('all_chars');
  const badges=badgeList(nw,avgH,stars);
  const got=badges.filter(b=>b.on).length;
  const score=Math.min(100,Math.round(clamp(nw/1500,0,1)*30+avgH*0.2+stars/36*25+got*3));
  S.final={nw:Math.round(nw),avgH,stars,got,score,g1,g2};
  P.years=(P.years||0)+1; P.best=Math.max(P.best||0,score);
  commitMonth();
  S.screen='results'; save(); ping('finish'); render();
}
function badgeList(nw,avgH,stars){
  const G=goals();
  return [
    {i:G[0].ic,t:G[0].name,d:`Saved ${R(G[0].amt)} by ${MONTHS[G[0].due-1]}`,on:S.goalsHit.g1===true},
    {i:G[1].ic,t:G[1].name,d:`Saved ${R(G[1].amt)} by ${MONTHS[G[1].due-1]}`,on:S.goalsHit.g2===true},
    {i:'📈',t:'Investor',d:'Held an index fund at year-end',on:S.inv.fund>0},
    {i:'🕵️',t:'Scam Spotter',d:'Lost nothing to scams',on:S.scamLost===0},
    {i:'🛡️',t:'Debt Dodger',d:'No buy-now-pay-later or loan shark',on:!S.bnplUsed&&!S.sharkUsed},
    {i:'🏆',t:'Challenge Champ',d:'6+ monthly challenges',on:S.challengesDone>=6},
    {i:'⭐',t:'Star Collector',d:'24+ stars this year',on:stars>=24},
    {i:'😊',t:'Living Well',d:'Average happiness 50+',on:avgH>=50}
  ];
}

/* ---------- save / resume / snapshot ---------- */
const SAVE_KEY='moneymoves_year_save_v2', RUNS_KEY='moneymoves_year_runs_v2';
function snapshot(){const c=Object.assign({},S);c.snap=null;return JSON.stringify(c);}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function loadSave(){try{const c=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');return c&&c.v===2?c:null;}catch(e){return null;}}
function clearSave(){try{localStorage.removeItem(SAVE_KEY);}catch(e){}}
function loadRuns(){try{return JSON.parse(localStorage.getItem(RUNS_KEY)||'[]');}catch(e){return [];}}
function saveRun(r){try{const a=loadRuns();a.push(r);localStorage.setItem(RUNS_KEY,JSON.stringify(a));}catch(e){}}

/* ---------- timer for timed events ---------- */
let timerId=null;
function clearTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
function startTimer(){
  clearTimer();
  const total=M().timer*1000, t0=Date.now();
  timerId=setInterval(()=>{
    const left=total-(Date.now()-t0), bar=$('#tbar'), txt=$('#tsec');
    if(bar) bar.style.width=Math.max(0,left/total*100)+'%';
    if(txt) txt.textContent=Math.max(0,Math.ceil(left/1000))+'s';
    if(left<=0){clearTimer(); if(S.screen==='month'&&S.step==='event'&&S.outcome===null) choose(0,true);}
  },200);
}

/* =========================================================
   VIEWS
   ========================================================= */
function monthBar(){return `<div class="months">${MONTHS.map((_,i)=>`<span class="${i+1<S.month?'done':i+1===S.month?'now':''}"></span>`).join('')}</div>`;}
function starsHTML(n){return `<span class="stars">${[0,1,2].map(i=>`<span class="${i<n?'star-on':'star-off'}">★</span>`).join('')}</span>`;}
function lvlCard(extra){
  const li=levelIdx(P.xp), L=LEVELS[li], N=LEVELS[li+1];
  const prog=N?((P.xp-L.xp)/(N.xp-L.xp)*100):100;
  return `<div class="lvl"><div class="badge-lvl">${li+1}</div><div style="flex:1"><b>${L.n}</b> <span class="muted small">· ${P.xp} XP${extra||''}</span>
    <div class="xpbar"><i style="width:${prog}%"></i></div>
    <div class="small muted">${N?`${N.xp-P.xp} XP to <b>${N.n}</b>: unlocks ${N.unlock}`:'Max level reached!'}</div></div></div>`;
}
function jarsHTML(){
  const max=Math.max(300,...Object.values(S.jars));
  const next=goals().find(g=>S.goalsHit[g.id]===undefined);
  const inv=S.inv.fund+S.inv.coin+S.inv.fd;
  const debt=S.owedFriend+S.owedShark+S.recurring.filter(r=>r.kind==='debt').reduce((a,r)=>a+r.amt*r.left,0);
  const toGo=next?next.amt-S.jars.savings:0;
  return `<div class="jars">${[['transport','🚌','Travel','#3BA7FF'],['data','📶','Data','#7B61FF'],['food','🍔','Food','#FF6B4A'],['savings','🎯','Savings','#13A35B'],['fun','🎉','Fun','#FFC93C']].map(j=>`<div class="jar"><div class="fill" style="background:${j[3]};height:${clamp(S.jars[j[0]]/max*100,0,100)}%"></div><div class="ic">${j[1]}</div><div class="nm">${T(j[2])}</div><div class="amt">${R(S.jars[j[0]])}</div></div>`).join('')}</div>
  <div class="stats">
    <div class="stat"><div class="l">${next?next.ic+' '+next.name:'🏁 Goals'}</div><div class="v">${next?`${R(Math.max(0,Math.min(S.jars.savings,next.amt)))}/${R(next.amt)}`:'Done'}</div>${next?`<div class="bar"><i style="width:${clamp(S.jars.savings/next.amt*100,0,100)}%;background:var(--good)"></i></div><div class="small muted">${toGo>0&&toGo<=next.amt*0.25?`<b style="color:var(--coral)">Only ${R(toGo)} to go!</b>`:`due end of ${MONTHS[next.due-1].slice(0,3)}`}</div>`:''}</div>
    <div class="stat"><div class="l">📈 Invested</div><div class="v">${R(inv)}</div>${debt?`<div class="small" style="color:var(--bad);font-weight:800">Debt ${R(debt)}</div>`:''}</div>
    <div class="stat"><div class="l">😊 ${T('Happiness')}</div><div class="v">${S.happy}</div><div class="bar"><i style="width:${S.happy}%;background:${S.happy>=50?'var(--sun)':'var(--coral)'}"></i></div></div>
  </div>
  <div class="chips"><span class="chip">🤝 Rep ${S.rep}</span><span class="chip">🧠 Knowledge ${S.know}</span><span class="chip">⭐ ${S.stars.reduce((a,b)=>a+(b||0),0)} stars</span><span class="chip">⚡ +${S.xpMonth} XP this month</span>${shieldOn()?`<span class="chip">${S.jars.savings>=300?'🛡️ Shield active':'🛡️ Shield needs R300 saved'}</span>`:''}</div>`;
}
function evText(e){return typeof e.text==='function'?e.text():e.text;}
function choiceOrder(e){
  const k=S.month+'-'+S.week+'-'+e.id;
  if(!S.order[k]||S.order[k].length!==e.ch.length){ const o=e.ch.map((_,i)=>i); for(let i=o.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[o[i],o[j]]=[o[j],o[i]];} S.order[k]=o; }
  return S.order[k];
}
const CAN_SPEAK=(()=>{try{return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance!=='undefined';}catch(e){return false;}})();
function speakEvent(){
  try{ const e=E[S.ev]; const txt=[e.title, evText(e)].concat(choiceOrder(e).map((i,n)=>'Option '+(n+1)+': '+e.ch[i].t)).join('. ').replace(/<[^>]+>/g,'');
    speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(txt); u.lang='en-ZA'; u.rate=0.95; speechSynthesis.speak(u); }catch(err){}
}
function notesHTML(){if(!S.notes.length)return '';const h=S.notes.map(n=>`<div class="${/^(🃏|📸)/.test(n)?'toast':'warn'}">${n}</div>`).join('');S.notes=[];return h;}

const V={
home(){
  const sv=loadSave();
  return `<section class="card hero fade"><div class="blob"></div><div class="blob2"></div>
    <span class="pill">Ages 13–17 · play month by month</span>
    <h1>The Year</h1>
    <p>Twelve months of real-life money: four different lives, changing income, rising prices, surprises, investing, scams, and choices that come back to bite… or reward you.</p></section>
  ${sv&&['month','monthEnd'].includes(sv.screen)?`<section class="card fade"><h3>Continue your year</h3><p class="muted">${esc(sv.name||'Player')} as ${CHARS[sv.charId].name} · ${MONTHS[sv.month-1]}, week ${sv.week}</p><button class="btn teal block" id="resume">Continue →</button></section>`:''}
  <section class="card fade"><h3>${sv?T('Or start a new year'):T("Who's playing?")}</h3>
    ${CP()?`<p class="muted">${(window.FLT?FLT:(x,...v)=>x.replace(/\{(\d)\}/g,(m,i)=>v[+i]))('Playing as {0} · class {1}',`<b>${esc(CP().name)}</b>`,esc(CP().code||''))}</p>`
    :`<label class="small" style="font-weight:800">${T('Your name or nickname')}</label>
    <input type="text" id="nm" placeholder="e.g. Lerato" maxlength="24" value="${esc(S.name)}" style="margin:4px 0 10px">
    <label class="small" style="font-weight:800">Class code <span class="muted">(optional, from your teacher)</span></label>
    <input type="text" id="cc" placeholder="e.g. GR10A" maxlength="12" value="${esc(S.classCode)}" style="margin:4px 0 12px;text-transform:uppercase">`}
    <div class="row" style="margin:12px 0;align-items:center"><button class="btn ghost sm" id="lowdata" style="flex:none">${LOWDATA?'✅':'⬜'} 📉 ${T('Low-data mode')}</button><span class="small muted">Skips web fonts and animations to save data.</span></div>
    <button class="btn primary block" id="toSetup">${T('Next →')}</button></section>`;
},
setup(){
  const li=levelIdx(P.xp);
  return `<section class="card fade">${lvlCard()}<div class="row" style="margin-top:12px"><button class="btn ghost sm" id="toCollection">🃏 Collection (${P.cards.length+P.moments.length}/${Object.keys(SCAM_CARDS).length+Object.keys(MOMENTS).length})</button></div></section>
  <section class="card fade"><h2>${T('Choose your life')}</h2><div class="chars">
    ${Object.entries(CHARS).map(([id,c])=>{const lock=li<c.lvl;return `<button class="charc ${S.charId===id?'sel':''} ${lock?'locked':''}" data-char="${id}" ${lock?'disabled':''}>
      <div class="ic">${lock?'🔒':c.ic}</div><b>${c.name}, ${c.age}</b><div class="w">${c.where}</div>
      <div class="d">${lock?`Reach level ${c.lvl+1} (${LEVELS[c.lvl].n}) to unlock`:c.blurb}</div>
      ${lock?'':`<div class="small muted" style="margin-top:6px">Goals: ${c.goals.map(g=>g.ic+' '+R(g.amt)).join(' · ')}</div>`}${P.chars.includes(id)?'<div class="small" style="color:var(--good);font-weight:800;margin-top:4px">✓ Year completed</div>':''}</button>`;}).join('')}
  </div></section>
  <section class="card fade"><h3>${T('Difficulty')}</h3><div class="seg3">
    ${Object.entries(MODES).map(([id,m])=>{const fm=FM(), lock=fm?id!==fm:li<m.lvl;return `<button class="${S.mode===id?'sel':''}" data-mode="${id}" ${lock?'disabled':''}>${lock?'🔒':m.ic} ${m.n}<small>${fm?(id===fm?'Set by your facilitator':'Locked by your facilitator'):lock?'Reach level 3':m.d} · XP ×${m.xp}</small></button>`;}).join('')}
  </div>
  <h3 style="margin-top:14px">Year code <span class="muted small">(optional, from your teacher)</span></h3>
  <input type="text" id="yc" placeholder="e.g. GR10A-TERM1" maxlength="20" value="${esc(S.yearCode||'')}" style="text-transform:uppercase">
  <p class="muted small" style="margin-top:4px">Everyone with the same code gets the same year: same income swings and the same surprises.</p>
  <h3 style="margin-top:14px">Year type</h3>
  ${li>=4?`<div class="seg3">${[['random','🎲','Surprise me']].concat(Object.entries(YEARS).map(([k,y])=>[k,y.ic,y.n])).map(y=>`<button class="${S.yearType===y[0]?'sel':''}" data-year="${y[0]}">${y[1]} ${y[2]}</button>`).join('')}</div>`
    :'<p class="muted small">🎲 Random every year: normal, boom, tough economy or load-shedding. Reach level 5 to choose.</p>'}
  </section>
  <button class="btn primary block" id="toQuiz">${T('Start the year →')}</button>`;
},
collection(){
  const newC=S.yearCards||[], allC=Object.keys(SCAM_CARDS), allM=Object.keys(MOMENTS);
  return `<section class="card fade"><span class="tag">Collection</span><h2>🃏 Scam cards ${P.cards.length}/${allC.length}</h2>
    <p class="muted small">Spot a scam during the year to collect its card.</p>
    <div class="cards">${allC.map(id=>{const c=SCAM_CARDS[id],got=P.cards.includes(id);return `<div class="scard ${got?'got':'lock'}">${newC.includes(id)?'<span class="new">NEW</span>':''}<div class="b">${got?c.ic:'❓'}</div><div class="t">${got?c.n:'???'}</div><div class="d">${got?c.rule:'Not spotted yet'}</div></div>`;}).join('')}</div></section>
  <section class="card fade"><h2>📸 Money Moments ${P.moments.length}/${allM.length}</h2>
    <div class="cards">${allM.map(id=>{const c=MOMENTS[id],got=P.moments.includes(id);return `<div class="scard ${got?'got':'lock'}">${(S.yearMoments||[]).includes(id)?'<span class="new">NEW</span>':''}<div class="b">${got?c.ic:'🔒'}</div><div class="t">${c.n}</div><div class="d">${c.d}</div></div>`;}).join('')}</div></section>
  <button class="btn ghost block" id="colBack">← Back</button>`;
},
quiz(){
  const which=S.screen==='prequiz'?'pre':'post';
  return FLQuiz.html({which, quiz:QUIZ, qi:S.qi, answers:S[which]});
},
month(){
  const m=S.month, Mo=S.m, C=CH();
  if(S.step==='news'){
    return `<section class="card hero ${m===12||m===6?'night':''} fade"><div class="blob"></div><span class="pill">${C.ic} ${C.name} · Month ${m} of 12 · ${MODES[S.mode].ic} ${MODES[S.mode].n}</span><h1>${MONTHS[m-1]}</h1>${monthBar()}<p class="small" style="margin:0">${YEARS[S.yearType].ic} ${YEARS[S.yearType].n}</p></section>
    ${notesHTML()}
    <section class="card fade"><h3>💰 ${T('Money in')}</h3><ul class="news">${Mo.news.map(n=>`<li><span>${n[0]}</span><span class="pos">+${R(n[1])}</span></li>`).join('')}</ul>
      ${Mo.out.length?`<h3 style="margin-top:14px">📤 ${T('Already committed')}</h3><ul class="news">${Mo.out.map(n=>`<li><span>${n[0]}</span><span class="neg">${R(n[1])}</span></li>`).join('')}</ul>`:''}
      <div class="total ${Mo.pool>=0?'ok':'no'}"><span>New money to plan this month</span><span>${R(Mo.pool)}</span></div>
      ${Mo.priceNews.length?`<h3 style="margin-top:14px">📰 ${T('News')}</h3>${Mo.priceNews.map(p=>`<div class="note">${p}</div>`).join('')}`:''}
      ${S.recurring.some(r=>r.kind==='sub')?`<h3 style="margin-top:14px">🍿 Subscriptions</h3>${S.recurring.filter(r=>r.kind==='sub').map(r=>`<div class="row" style="align-items:center;justify-content:space-between;margin:6px 0"><span><b>${r.name}</b> · ${R(r.amt)} a month</span><button class="btn ghost sm" data-cancel="${r.id}" style="flex:none">Cancel it</button></div>`).join('')}`:''}
    </section>
    <section class="card fade"><div class="challenge"><span class="tag">Monthly challenge · +15 XP</span><h3 style="margin-top:6px">${chal().t}</h3>
      <p class="small muted">Complete it and Gogo sends a R75 bonus next month.</p>
      ${Mo.accepted?'<b style="color:var(--violet)">✓ Challenge accepted</b>':Mo.declined?'<span class="muted">Skipped</span>':`<div class="row"><button class="btn teal sm" id="accept">${T('Accept challenge')}</button><button class="btn ghost sm" id="decline">${T('Skip')}</button></div>`}</div></section>
    <button class="btn primary block" id="toAlloc" ${Mo.accepted||Mo.declined?'':'disabled'}>${T('Plan my budget →')}</button>`;
  }
  if(S.step==='alloc'){
    const tot=Object.values(S.alloc).reduce((a,b)=>a+b,0), left=S.allocTotal-tot, p=PLANS[S.plan];
    const need=taxiFare(m)*4, lunchN=lunch(m)*4, dataN=p.per==='week'?planPrice(S.plan,m)*4:planPrice(S.plan,m);
    return `<section class="card fade">${monthBar()}<span class="tag">${MONTHS[m-1]} · Plan</span><h2>${T('Choose your data plan')}</h2>
      ${Object.keys(PLANS).map(id=>{const pl=PLANS[id];return `<button class="choice ${S.plan===id?'sel':''}" data-plan="${id}">${pl.n}<span class="sub">${R(planPrice(id,m))} per ${pl.per} · ≈ ${R(perGB(id,m))} per GB${pl.happy?' · often runs short':''}</span></button>`;}).join('')}</section>
    <section class="card fade"><h2>${T('Split your money into jars')}</h2>
      <p class="muted small"><span>Total available:</span> <b>${R(S.allocTotal)}</b>. <span>Savings can only go up here: taking money out of savings counts as a raid.</span></p>
      ${[['transport','🚌','Transport',`Needs about ${R(need)} this month`],['data','📶','Data',`Your plan: ${R(dataN)} this month`],['food','🍔','Food',`Lunch: about ${R(lunchN)}`],['savings','🎯','Savings',`Min ${R(S.allocMinSav)} (already saved)`],['fun','🎉','Fun','Treats, outings, surprises']].map(j=>`<div class="alloc"><div class="ic">${j[1]}</div><div><b>${j[2]}</b><div class="hint">${j[3]}</div>
        <input type="range" min="${j[0]==='savings'?S.allocMinSav:0}" max="${S.allocTotal}" step="10" value="${S.alloc[j[0]]}" data-r="${j[0]}"></div>
        <div class="stepper"><button data-m="${j[0]}">−</button><span>${R(S.alloc[j[0]])}</span><button data-p="${j[0]}">+</button></div></div>`).join('')}
      <div class="total ${left===0?'ok':'no'}" id="totbox"><span>${left===0?'✓ Every rand has a job':left>0?'Still to allocate':'Over budget by'}</span><span>${left===0?R(S.allocTotal):R(Math.abs(left))}</span></div>
      <div class="row" style="margin-top:10px"><button class="btn ghost sm" id="autoFill">Fill the essentials for me</button></div>
      <button class="btn primary block" id="go" style="margin-top:12px" ${left!==0?'disabled':''}>${T('Start week 1 →')}</button></section>`;
  }
  let body='';
  if(S.step==='costs'){
    body=`<span class="tag">${MONTHS[m-1]} · Week ${S.week} of 4</span><h2>${T("This week's regular costs")}</h2>
      <ul class="news">${weekCosts().map(i=>`<li><span>${i[0]}</span><span>${R(i[2])}</span></li>`).join('')}</ul>
      <button class="btn teal block" id="pay">${T('Pay & continue →')}</button>`;
  } else if(S.step==='event'&&S.ev){
    const e=E[S.ev];
    const cls=/Scam|shark/i.test(e.tag)?'red':/Invest|Saving|Earn|Hustle|Income|Business|Reward|Opportunity/.test(e.tag)?'green':e.tag==='Consequence'?'sun':'';
    const head=`<div class="row" style="align-items:center;gap:14px;flex-wrap:nowrap"><div class="event-ic">${e.ic}</div><div><span class="tag ${cls}">${MONTHS[m-1].slice(0,3)} · Week ${S.week} · ${e.tag}</span><h2 style="margin-top:6px">${e.title}</h2></div></div>`;
    body=S.outcome===null
      ? `${head}<p>${evText(e)}</p>${CAN_SPEAK?`<p style="margin:-4px 0 8px"><button class="btn ghost sm" id="speak">🔊 ${T('Read aloud')}</button></p>`:''}${e.timed?`<div class="small" style="font-weight:800;color:var(--coral)">⏱️ ${T('Decide fast:')} <span id="tsec">${M().timer}s</span></div><div class="timer"><i id="tbar" style="width:100%"></i></div>`:''}${choiceOrder(e).map(i=>{const c=e.ch[i];return `<button class="choice" data-c="${i}"${c.smart?' data-smart="1"':''}>${c.t}${c.s?`<span class="sub">${c.s}</span>`:''}</button>`;}).join('')}`
      : `${head}<div class="outcome"><b>${T('What happened:')}</b> ${S.outcome}</div><div class="tip"><b>💡 ${T('Money tip:')}</b> ${e.tip}</div><button class="btn teal block" id="enext">${T('Continue →')}</button>`;
  }
  return `<section class="card fade">${monthBar()}${jarsHTML()}</section>${notesHTML()}<section class="card fade">${body}</section>
  <p style="text-align:center"><button class="linkbtn" id="quit">${T('Save & exit')}</button></p>`;
},
monthEnd(){
  const m=S.month, rp=S.m.report, nw=netWorth(), prev=m>1&&S.history[m-2]?S.history[m-2].nw:null;
  return `<section class="card hero fade"><div class="blob"></div><span class="pill">Month ${m} report</span><h1>${MONTHS[m-1]} done!</h1>
    <div style="font-size:2rem">${starsHTML(rp.nStars)}</div>
    <p>Net worth <b>${R(nw)}</b>${prev!==null?` (${nw>=prev?'▲':'▼'} ${R(Math.abs(nw-prev))})`:''} · Happiness ${S.happy} · <b>+${S.xpMonth} XP</b></p></section>
  ${notesHTML()}
  <section class="card fade"><h3>⭐ ${T('Stars this month')}</h3>${rp.st.map(s=>`<div class="note">${s.on?'⭐':'☆'} ${s.t}</div>`).join('')}
    ${rp.nStars<3&&S.rewinds>0?`<div class="row" style="margin-top:12px;align-items:center"><button class="btn ghost sm" id="rewind" style="flex:none">⏪ Replay ${MONTHS[m-1]}</button><span class="small muted">${S.rewinds} rewind${S.rewinds>1?'s':''} left this year. Same surprises, second chance.</span></div>`:''}</section>
  <section class="card fade">${jarsHTML()}</section>
  ${rp.goalNotes.length?`<section class="card fade"><h3>🎯 ${T('Goals')}</h3>${rp.goalNotes.map(n=>`<div class="note">${n}</div>`).join('')}</section>`:''}
  <section class="card fade"><h3>📊 ${T('This month')}</h3>
    ${rp.rep.length?`<ul class="news">${rp.rep.map(r=>`<li><span>${r[0]}</span><span class="${r[1]>=0?'pos':'neg'}">${r[1]>=0?'+':''}${R(r[1])} <span class="chg ${r[2]>=0?'up':'dn'}">(${pct(r[2])})</span></span></li>`).join('')}</ul>`:'<p class="muted">No investments or interest yet.</p>'}
    ${rp.cOk===null?'':`<div class="note">${rp.cOk?'🏆 Challenge complete! +15 XP and R75 bonus next month.':'❌ Challenge missed: '+esc(chal().t.toLowerCase())+'.'}</div>`}
    <div class="note">You spent ${R(S.m.funSpent)} from your Fun jar${S.m.raided?` and raided ${R(S.m.raided)} from savings`:''}.</div></section>
  ${S.inv.fundOn||S.inv.coinOn||S.inv.fd?`<section class="card fade"><h3>💼 ${T('Investment desk')}</h3>
    <p class="small muted">Move money between savings and investments, R50 at a time. Savings: <b>${R(S.jars.savings)}</b></p>
    ${S.inv.fundOn?`<div class="inv"><div class="h"><div><b>SunGrow Index Fund</b><div class="small muted">Many companies · goes up and down · grows over time</div></div><div class="v">${R(S.inv.fund)}</div></div>
      <div class="row" style="margin-top:8px"><button class="btn teal sm" data-buy="fund">+ R50 from savings</button><button class="btn ghost sm" data-sell="fund">− R50 to savings</button></div></div>`:''}
    ${S.inv.coinOn?`<div class="inv"><div class="h"><div><b>HypeCoin</b><div class="small muted">Very risky · can jump or crash</div></div><div class="v">${R(S.inv.coin)}</div></div>
      <div class="row" style="margin-top:8px"><button class="btn teal sm" data-buy="coin">+ R50 from savings</button><button class="btn ghost sm" data-sell="coin">− R50 to savings</button></div></div>`:''}
    ${S.inv.fd?`<div class="inv"><div class="h"><div><b>Fixed deposit (locked)</b><div class="small muted">Matures at the end of ${MONTHS[Math.min(11,S.inv.fdMature-1)]}</div></div><div class="v">${R(S.inv.fd)}</div></div></div>`:''}
  </section>`:''}
  <button class="btn primary block" id="nextMonth">${m<12?`Lock in ${MONTHS[m-1]} & go to ${MONTHS[m]} →`:'Lock in & see my year →'}</button>
  <p style="text-align:center"><button class="linkbtn" id="quit">${T('Save & exit')}</button></p>`;
},
levelup(){ return ''; },
results(){
  const F=S.final, badges=badgeList(F.nw,F.avgH,F.stars);
  const ups=S.levelUps.splice(0);
  return `<section class="card hero night fade"><div class="blob"></div><div class="blob2"></div><span class="pill">${CH().ic} ${CH().name}'s year · ${MODES[S.mode].ic} ${MODES[S.mode].n} · ${YEARS[S.yearType].n}</span>
    <h1>${F.score>=75?'Money master 🏆':F.score>=50?'Solid year 👍':'Tough year, lessons learnt 💪'}</h1>
    <div class="big">${F.score}<span style="font-size:1.2rem"> / 100 Year Score</span></div>
    <p style="margin-top:10px">Net worth <b>${R(F.nw)}</b> · Happiness <b>${F.avgH}</b> · ⭐ <b>${F.stars}/36</b> · Badges <b>${F.got}/8</b>${P.best===F.score&&P.years>1?' · <b>New personal best!</b>':''}</p></section>
  ${ups.map(i=>`<div class="toast">⬆️ LEVEL UP! You're now level ${i+1}: <b>${LEVELS[i].n}</b>. Unlocked: ${LEVELS[i].unlock}</div>`).join('')}
  <section class="card fade">${lvlCard(` · +${S.xpYear} this year`)}</section>
  <section class="card fade"><h3>📖 ${T('Your story')}</h3><p class="story">${storyText()}</p></section>
  <section class="card fade"><h3>Your year in a chart</h3>${chartSVG()}
    <div class="starrow" style="margin-top:10px">${MONTHS.map((mn,i)=>`<div>${mn.slice(0,1)}<br>${'★'.repeat(S.stars[i]||0)||'·'}</div>`).join('')}</div></section>
  <section class="card fade"><div class="kpis">
    <div class="kpi"><div class="v">${R(S.history.reduce((a,h)=>a+h.income,0))}</div><div class="l">Total income</div></div>
    <div class="kpi"><div class="v">${R(S.inv.fund+S.inv.coin+S.inv.fd)}</div><div class="l">Invested at year-end</div></div>
    <div class="kpi"><div class="v">${R(S.scamLost)}</div><div class="l">Lost to scams (${S.scamsSpotted} spotted)</div></div>
    <div class="kpi"><div class="v">🤝 ${S.rep} · 🧠 ${S.know}</div><div class="l">Reputation · Knowledge</div></div></div></section>
  <section class="card fade"><h3>Badges</h3><div class="badges">${badges.map(x=>`<div class="badge ${x.on?'':'off'}"><div class="b">${x.i}</div><div class="t">${x.t}</div><div class="d">${x.d}</div></div>`).join('')}</div></section>
  ${(S.yearCards.length||S.yearMoments.length)?`<section class="card fade"><h3>New in your collection</h3><div class="cards">${S.yearCards.map(id=>`<div class="scard got"><span class="new">NEW</span><div class="b">${SCAM_CARDS[id].ic}</div><div class="t">${SCAM_CARDS[id].n}</div><div class="d">${SCAM_CARDS[id].rule}</div></div>`).join('')}${S.yearMoments.map(id=>`<div class="scard got"><span class="new">NEW</span><div class="b">${MOMENTS[id].ic}</div><div class="t">${MOMENTS[id].n}</div><div class="d">${MOMENTS[id].d}</div></div>`).join('')}</div></section>`:''}
  <section class="card fade"><h3>Take the final quiz</h3><p>See how much you learnt this year.</p><button class="btn primary block" id="toPost">${T('Final quiz →')}</button></section>`;
},
summary(){
  const pre=S.pre.reduce((a,v,i)=>a+(v===QUIZ[i].a?1:0),0), post=S.post.reduce((a,v,i)=>a+(v===QUIZ[i].a?1:0),0);
  return `<section class="card fade"><span class="tag">Your learning</span>
  <h2>${post>pre?`You improved by ${post-pre} ${post-pre===1?'answer':'answers'}! 🚀`:post===QUIZ.length?'Perfect score! 🏆':'Nice work!'}</h2>
  <div class="cmp"><span>Before</span><div class="bar"><i style="width:${pre/QUIZ.length*100}%;background:var(--muted)"></i></div><b>${pre}/${QUIZ.length}</b></div>
  <div class="cmp"><span>After</span><div class="bar"><i style="width:${post/QUIZ.length*100}%;background:var(--teal)"></i></div><b>${post}/${QUIZ.length}</b></div></section>
  <section class="card fade"><h3>The answers</h3>${QUIZ.map((q,i)=>`<p><b>${i+1}. ${q.q}</b><br>${S.post[i]===q.a?'✅':'❌'} ${q.o[q.a]}</p>`).join('')}</section>
  <div class="row">${S.classCode?'<button class="btn teal" id="toBoard">🏅 Class leaderboard</button>':''}<button class="btn primary" id="again">Play another year</button><button class="btn ghost" id="toCollection">🃏 Collection</button></div>`;
},
board(){
  const B=S.board;
  if(!B) return `<section class="card fade"><h2>Loading leaderboard…</h2></section>`;
  const cats=[['score','🏆','Year Score',v=>v],['nw','💰','Net worth',v=>R(v)],['scamsSpotted','🕵️','Scam Detective',v=>v+' spotted'],['avgH','😊','Balanced Life',v=>v+' happiness'],['stars','⭐','Star Collector',v=>v+' stars']];
  return `<section class="card fade lb"><span class="tag">Class ${esc(S.classCode)}</span><h2>🏅 Class leaderboard</h2>
    <p class="muted small">${B.players} player${B.players===1?'':'s'} · Class total net worth <b>${R(B.totalNw)}</b>${B.source==='local'?' · this device only':''}</p>
    ${cats.map(c=>`<div class="cat"><h3>${c[1]} ${c[2]}</h3><ol>${(B.cats[c[0]]||[]).map(r=>`<li class="${r.name.toLowerCase()===S.name.toLowerCase()?'me':''}"><span>${esc(r.name||'—')}</span><span>${c[3](r.v)}</span></li>`).join('')||'<li class="muted">No players yet</li>'}</ol></div>`).join('')}
    <p class="muted small">Different ways to win: you don't need the most money to top a board.</p></section>
  <button class="btn ghost block" id="boardBack">← Back</button>`;
},
dash(){
  const all=loadRuns(); const classes=[...new Set(all.map(r=>r.classCode).filter(Boolean))].sort();
  const runs=S.dashClass?all.filter(r=>r.classCode===S.dashClass):all;
  const n=runs.length, avg=f=>n?runs.reduce((a,r)=>a+(f(r)||0),0)/n:0, share=f=>n?Math.round(runs.filter(f).length/n*100):0;
  return `<section class="card fade"><span class="tag">Facilitator view · prototype</span><h2>The Year: impact</h2>
  <p class="muted small">${API?'Results from every device that played through the server.':'Completed years saved on this device only.'}</p>
  ${classes.length?`<p><label class="small" style="font-weight:800">Class: </label><select id="dashClass"><option value="">All classes</option>${classes.map(c=>`<option ${S.dashClass===c?'selected':''}>${esc(c)}</option>`).join('')}</select></p>`:''}
  ${!n?'<div class="tip">No completed years yet. Finish a full year to see results here.</div>':`<div class="kpis">
    <div class="kpi"><div class="v">${n}</div><div class="l">Completed years</div></div>
    <div class="kpi"><div class="v">${Math.round(avg(r=>r.pre)/QUIZ.length*100)}% → ${Math.round(avg(r=>r.post)/QUIZ.length*100)}%</div><div class="l">Avg quiz score, before → after</div></div>
    <div class="kpi"><div class="v">${R(avg(r=>r.nw))}</div><div class="l">Avg ending net worth</div></div>
    <div class="kpi"><div class="v">${avg(r=>r.stars).toFixed(1)}/36</div><div class="l">Avg stars</div></div>
    <div class="kpi"><div class="v">${share(r=>r.invested)}%</div><div class="l">Invested in the index fund</div></div>
    <div class="kpi"><div class="v">${share(r=>r.scamLost>0)}%</div><div class="l">Lost money to a scam</div></div>
    <div class="kpi"><div class="v">${share(r=>r.shark||r.bnpl)}%</div><div class="l">Used credit or a loan shark</div></div>
    <div class="kpi"><div class="v">${share(r=>r.goal1)}% · ${share(r=>r.goal2)}%</div><div class="l">Reached goal 1 · goal 2</div></div></div>`}</section>
  ${n?mistakesHTML(runs):''}${funnelHTML()}${guideHTML()}
  <section class="card fade"><p class="small" style="margin:0">💡 <b>Tip:</b> give your class the same <b>Year code</b> (e.g. GR10A-TERM1) on the setup screen, and everyone plays the same year. That makes results fair to compare and easy to discuss together.</p></section>
  ${n?`<section class="card fade"><h3>Recent players</h3><table><thead><tr><th>Name</th><th>Class</th><th>Life</th><th>Year code</th><th>Quiz</th><th>Score</th></tr></thead><tbody>
    ${runs.slice(-15).reverse().map(r=>`<tr><td>${esc(r.name||'—')}</td><td>${esc(r.classCode||'—')}</td><td>${esc((CHARS[r.character]||{}).name||'—')} ${r.mode==='hard'?'🔴':r.mode==='easy'?'🟢':''}</td><td>${esc(r.yearCode||'—')}</td><td>${r.pre} → ${r.post}</td><td>${r.score}</td></tr>`).join('')}</tbody></table></section>`:''}
  <div class="row"><button class="btn primary" id="again">Back to start</button>${n?'<button class="btn ghost" id="clearRuns">Clear data</button>':''}</div>`;
}
};

function storyText(){
  const C=CH(), F=S.final, G=goals();
  const first=S.history[0]?S.history[0].nw:0;
  const best=S.history.reduce((b,h,i)=>!b||h.nw-(i?S.history[i-1].nw:0)>b.d?{m:h.month,d:h.nw-(i?S.history[i-1].nw:0)}:b,null);
  const parts=[];
  parts.push(`${C.name} started the year in ${C.where} with ${R(first)} to their name after January.`);
  if(best&&best.d>0) parts.push(`The best month was ${MONTHS[best.m-1]}, when net worth grew by ${R(best.d)}.`);
  {const gs=G.map(g=>S.goalsHit[g.id]?`they paid for the ${g.name.toLowerCase()} ${g.ic}`:`the ${g.name.toLowerCase()} slipped away`).join(', and ');parts.push(gs.charAt(0).toUpperCase()+gs.slice(1)+'.');}
  if(S.scamsSpotted) parts.push(`They spotted ${S.scamsSpotted} scam${S.scamsSpotted>1?'s':''}${S.scamLost?`, though one cost them ${R(S.scamLost)}`:' and never lost a cent to one'}.`);
  if(S.inv.fund>0) parts.push(`By December they had ${R(S.inv.fund)} quietly growing in an index fund.`);
  if(S.flags.biz&&getRec('biz')) parts.push(`Their snack stall was still running, bringing in about ${R(getRec('biz').amt)} a month.`);
  if(S.sharkUsed) parts.push('A loan shark made a few months harder than they needed to be.');
  parts.push(S.rep>=65?'Friends trusted them and showed up for them.':S.rep<35?'Saving hard came at the cost of some friendships.':'They kept a decent balance between money and friends.');
  parts.push(`They finished on ${R(F.nw)}, with ${F.stars} stars and a Year Score of ${F.score}.`);
  return parts.join(' ');
}
function chartSVG(){
  const h=S.history.filter(Boolean); if(!h.length) return '';
  const W=640,H=220,pl=56,pr=36,pt=14,pb=28;
  const nwMax=Math.max(500,...h.map(x=>x.nw)), nwMin=Math.min(0,...h.map(x=>x.nw));
  const x=i=>pl+(W-pl-pr)*(h.length===1?0.5:i/(h.length-1)), y=v=>pt+(H-pt-pb)*(1-(v-nwMin)/(nwMax-nwMin||1)), yh=v=>pt+(H-pt-pb)*(1-v/100);
  const line=(f,k)=>h.map((p,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${f(p[k]).toFixed(1)}`).join(' ');
  return `<div class="legend"><span><i style="background:var(--teal)"></i>Net worth</span><span><i style="background:var(--sun)"></i>Happiness (right axis)</span></div>
  <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Net worth and happiness by month">
    ${[nwMin,(nwMin+nwMax)/2,nwMax].map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${y(t)}" y2="${y(t)}" stroke="#EDE4D3"/><text x="${pl-6}" y="${y(t)+4}" text-anchor="end">${R(t)}</text>`).join('')}
    ${nwMin<0?`<line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" stroke="#B9B2A3" stroke-dasharray="4 4"/>`:''}
    <text x="${W-pr+6}" y="${yh(100)+4}">100</text><text x="${W-pr+6}" y="${yh(0)+4}">0</text>
    <path d="${line(yh,'happy')}" fill="none" stroke="#FFC93C" stroke-width="3" stroke-linejoin="round"/>
    <path d="${line(y,'nw')}" fill="none" stroke="#0E9F8E" stroke-width="3.5" stroke-linejoin="round"/>
    ${h.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.nw)}" r="4" fill="#0E9F8E"><title>${MONTHS[p.month-1]}: ${R(p.nw)}</title></circle><text x="${x(i)}" y="${H-8}" text-anchor="middle">${MONTHS[p.month-1].slice(0,1)}</text>`).join('')}
  </svg>`;
}

/* ---------- discussion guide for facilitators ---------- */
const DISCUSS={
  mall:'How do you balance fun with friends and your savings goals? Is it okay to say "not this time"?',
  party:'What makes a gift meaningful? How do friendships and money affect each other?',
  sale:'Why do shops use countdowns and "today only"? How would you decide calmly?',
  borrow:'When is lending to family a good idea? How much could you afford to lose?',
  crack:'When is the cheapest option actually more expensive? What would you check before choosing?',
  stream:'How much does out-of-bundle data really cost? What free alternatives are near your school?',
  sub:'List the subscriptions your household pays for. What do they cost over a year?',
  bnpl:'What is the total cost of buy-now-pay-later? How does it affect future months?',
  shark:'Work out the interest: borrow R200, repay R300. Where can people borrow more safely?',
  shark_again:'Why do people keep going back to loan sharks? How do you break the cycle?',
  coin:'What makes something an investment versus a gamble? How much risk is okay?',
  fund_intro:'What is an index fund? Why does spreading money across many companies reduce risk?',
  fd:'Why does locking money away earn more interest? When would that be a bad idea?',
  scam_prize:'What are the red flags in a "you won" message? Have you received one?',
  scam_bank:'How can you check whether a bank message is real?',
  scam_otp:'What is an OTP for? Who should ever see it?',
  scam_club:'How does a Ponzi scheme pay early members? Why does it always collapse?',
  scam_shop:'How can you check if an online shop is real before paying?',
  scam_family:'What would you ask to check it really is your family member?',
  scam_job:'Why would a real employer never ask you to pay to start?',
  scam_bursary:'How do real bursary applications work? Where would you find legit ones?',
  scam_mule:'What is a money mule and why is it a crime, even if you "only" pass money on?',
  scam_simswap:'What are the first three things to do if your phone suddenly says "No service"?',
  family_need:'Supporting family is part of many budgets. How do you plan for it without going broke?',
  team_tour:'Is spending on experiences ever "smart"? What other ways could you raise the money?',
  gogo_ill:'How does an emergency fund help you show up for people you love?',
  shift_vs_study:'When is your time worth more than money? How do you weigh short-term cash against long-term results?',
  debt_help:'What are the steps to get out of debt? Who can young people ask for help?',
  exams:'How is spending on learning an investment in yourself?',
  tuck:'Add up a R10-a-day habit over a school year. What else could that money do?',
  festive:'How can families plan for December so January isn\'t a crisis?',
  holiday_job:'What are the trade-offs between earning money and spending time with friends?',
  biz_start:'What does it cost to start a small business? How do you know if it\'s profitable?',
  biz_comp:'How can a small business compete without just cutting prices?'
};
function guideHTML(){
  const ids=Object.keys(DISCUSS).filter(id=>E[id]);
  return `<section class="card fade guide"><details><summary>📚 Discussion guide (${ids.length} topics)</summary>
    ${ids.map(id=>`<p><b>${E[id].ic} ${esc(E[id].title)}</b><br><span class="muted small">Lesson: ${esc(E[id].tip)}</span><br>💬 ${esc(DISCUSS[id])}</p>`).join('')}</details></section>`;
}
function mistakesHTML(runs){
  const agg={}; runs.forEach(r=>Object.entries(r.ev||{}).forEach(([id,v])=>{const a=agg[id]||(agg[id]=[0,0]);a[0]+=v[0];a[1]+=v[1];}));
  const min=runs.length>=5?3:1;
  const rows=Object.entries(agg).filter(([id,v])=>E[id]&&v[0]>=min&&v[1]>0).map(([id,v])=>({id,seen:v[0],rate:v[1]/v[0]})).sort((a,b)=>b.rate-a.rate||b.seen-a.seen).slice(0,6);
  if(!rows.length) return '';
  return `<section class="card fade"><h3>🎯 Most common mistakes</h3><p class="muted small">Events where players most often chose a risky option. Good starting points for class discussion.</p>
    ${rows.map(r=>`<div class="note"><b>${E[r.id].ic} ${esc(E[r.id].title)}</b>: <span style="color:var(--bad)">${Math.round(r.rate*100)}%</span> of ${r.seen} decisions<br><span class="small">💬 ${esc(DISCUSS[r.id]||E[r.id].tip)}</span></div>`).join('')}</section>`;
}

/* ---------- playtest analytics: where do players stop? ---------- */
const PROG_KEY='moneymoves_progress_v1';
function ping(stage){
  try{const all=JSON.parse(localStorage.getItem(PROG_KEY)||'{}');const o=all[S.sid]||{classCode:S.classCode,started:Date.now(),maxMonth:0};
    o.maxMonth=Math.max(o.maxMonth||0,S.month); if(stage==='finish')o.finished=true; o.monthSecs=S.monthSecs; o.at=Date.now(); all[S.sid]=o; localStorage.setItem(PROG_KEY,JSON.stringify(all));}catch(e){}
  if(typeof API!=='undefined'&&API){ api('/api/progress',{method:'POST',body:JSON.stringify({sid:S.sid,game:'budget-year',class_code:S.classCode,name:S.name,max_month:S.month,finished:stage==='finish',month_secs:S.monthSecs})}).catch(()=>{}); }
}
function localFunnel(klass){
  let all={}; try{all=JSON.parse(localStorage.getItem(PROG_KEY)||'{}');}catch(e){}
  const list=Object.values(all).filter(o=>!klass||o.classCode===klass);
  const reached=MONTHS.map((_,i)=>list.filter(o=>o.maxMonth>=i+1).length);
  const med=a=>{a=a.filter(x=>x>0).sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0;};
  return {sessions:list.length,reached,finished:list.filter(o=>o.finished).length,medianSecs:MONTHS.map((_,i)=>med(list.map(o=>(o.monthSecs||[])[i]||0)))};
}
function funnelHTML(){
  let d;
  if(typeof API!=='undefined'&&API){
    const k=S.dashClass||'';
    if(!S.funnelCache||S.funnelCache.k!==k){ if(!S.funnelLoading){S.funnelLoading=true; api('/api/funnel?game=budget-year'+(k?'&class='+encodeURIComponent(k):'')).then(j=>{S.funnelCache={k,d:j};S.funnelLoading=false;if(S.screen==='dash')render();}).catch(()=>{S.funnelLoading=false;});} return '<section class="card fade"><h3>🧪 Where players stop</h3><p class="muted">Loading…</p></section>'; }
    d=S.funnelCache.d;
  } else d=localFunnel(S.dashClass);
  if(!d.sessions) return '';
  let worst=null; for(let i=1;i<12;i++){const drop=(d.reached[i-1]-d.reached[i])/Math.max(1,d.sessions); if(drop>0&&(!worst||drop>worst.drop)) worst={i,drop};}
  return `<section class="card fade"><h3>🧪 Where players stop</h3><p class="muted small">${d.sessions} year${d.sessions===1?'':'s'} started · ${d.finished} finished (${Math.round(d.finished/d.sessions*100)}%). Bars show how many players reached each month. Time is the median minutes spent on that month.</p>
    ${MONTHS.map((mn,i)=>`<div class="funnel"><span>${mn.slice(0,3)}</span><div class="bar"><i style="width:${d.reached[i]/d.sessions*100}%;background:${worst&&worst.i===i?'var(--coral)':'var(--teal)'}"></i></div><span>${Math.round(d.reached[i]/d.sessions*100)}% · ${d.medianSecs[i]?Math.max(1,Math.round(d.medianSecs[i]/60))+'m':'–'}</span></div>`).join('')}
    ${worst?`<div class="warn" style="margin-top:10px">Biggest drop-off: between <b>${MONTHS[worst.i-1]}</b> and <b>${MONTHS[worst.i]}</b> (${Math.round(worst.drop*100)}% of players stopped). Watch what happens in that month during playtests.</div>`:''}</section>`;
}

/* ---------- leaderboard data ---------- */
function localBoard(){
  const runs=loadRuns().filter(r=>r.classCode===S.classCode);
  return boardFrom(runs,'local');
}
function boardFrom(runs,source){
  // keep each player's best score
  const best={}; runs.forEach(r=>{const k=(r.name||'').toLowerCase(); if(!best[k]||r.score>best[k].score) best[k]=r;});
  const list=Object.values(best);
  const top=k=>list.slice().sort((a,b)=>(b[k]||0)-(a[k]||0)).slice(0,5).map(r=>({name:r.name,v:r[k]||0}));
  return {players:list.length,totalNw:list.reduce((a,r)=>a+(r.nw||0),0),cats:{score:top('score'),nw:top('nw'),scamsSpotted:top('scamsSpotted'),avgH:top('avgH'),stars:top('stars')},source};
}
async function loadBoard(){
  S.board=null; render();
  if(API){ try{ const j=await api('/api/leaderboard?game=budget-year&class='+encodeURIComponent(S.classCode)); S.board=Object.assign(j,{source:'server'}); render(); return; }catch(e){} }
  S.board=localBoard(); render();
}

/* =========================================================
   RENDER + EVENTS
   ========================================================= */
function render(){
  clearTimer();
  const v=(S.screen==='prequiz'||S.screen==='postquiz')?'quiz':S.screen;
  app.innerHTML=V[v]();
  window.scrollTo({top:0,behavior:'smooth'});
  if(afterRender()) return;   // lender pop-up is open: don't start a decision timer behind it
  if(S.screen==='month'&&S.step==='event'&&S.ev&&S.outcome===null&&E[S.ev].timed) startTimer();
}

/* ---------- Choko health bar, credit score and lenders ---------- */
function baseHealth(){
  return clamp(Math.round(clamp(netWorth()/1500,0,1)*50 + S.happy*0.3 + 20 - debtTotal()/1000*30 - (S.owedShark>0?10:0)),0,100);
}
function afterRender(){
  if(typeof FLH==='undefined') return false;
  FLH.update(S.fl, baseHealth(), !!S.fl && ['month','monthEnd','results'].includes(S.screen));
  if(!(S.fl && S.lendNeed>0 && S.screen==='month')) return false;
  FLH.lend(S.fl, S.lendNeed, {alt:'Ask a friend instead (no interest, paid back next month)'}).then(r=>{
    if(!r) return;
    const need=S.lendNeed; S.lendNeed=0;
    if(r.type==='alt'){
      S.owedFriend+=need;
      if(S.rep>=65) S.notes.push(`A friend lent you ${R(need)} without a fuss. Pay them back next month.`);
      else { mood(-5); S.notes.push(`You had to borrow ${R(need)} from a friend. It gets paid back next month.`); }
    } else {
      const extra=r.amount-need; if(extra>0) S.jars.fun+=extra;
      if(r.type==='shark'){ S.sharkUsed=true; if(S.m) S.m.shark=true; }
      S.notes.push(r.type==='bank'?`🏦 The bank lent you ${R(r.amount)}. Repayments come out of next month's money. Pay on time to build your credit.`:`🦈 A mashonisa lent you ${R(r.amount)}. 30% of it is added every month until it's paid.`);
    }
    save(); render();
  });
  return true;
}
function go(s){S.screen=s;render();}
function allocLeft(){return S.allocTotal-Object.values(S.alloc).reduce((a,b)=>a+b,0);}
function newYear(){
  const keep={name:S.name,classCode:S.classCode,charId:S.charId,mode:S.mode,yearType:S.yearType};
  fresh(); Object.assign(S,keep);
  if(levelIdx(P.xp)<CHARS[S.charId].lvl) S.charId='lerato';
  if(levelIdx(P.xp)<MODES[S.mode].lvl) S.mode='normal';
  if(FM()) S.mode=FM();
  if(levelIdx(P.xp)<4) S.yearType='random';
}
/* difficulty set by the facilitator for this group: easy / medium (= Normal) / hard */
/* the learner signed in on the Choko welcome page */
function CP(){ try{ return window.FinLitProfile&&FinLitProfile.get(); }catch(e){ return null; } }
function FM(){ if(!window.FinLitProfile||!FinLitProfile.get()) return null; return ({easy:'easy',medium:'normal',hard:'hard'})[FinLitProfile.diff('budget-year')]; }
function beginYear(){
  if(FM()) S.mode=FM();
  seedRng('year');
  S.sid=Math.random().toString(36).slice(2,10)+Date.now().toString(36); S.monthSecs=[];
  const yt=S.yearType==='random'?pick(['normal','normal','boom','recession','loadshedding']):S.yearType;
  S.yearType=yt;
  S.crash=6+Math.floor(rnd()*4); S.coinCrash=7+Math.floor(rnd()*4);
  const crashSize=yt==='recession'?-0.2:-0.12, drift=yt==='boom'?0.013:0.008;
  S.fundR=MONTHS.map((_,i)=>{const m=i+1;if(m===S.crash)return crashSize;if(m===S.crash+1)return 0.05;return drift+gauss()*0.025;});
  S.coinR=MONTHS.map((_,i)=>{const m=i+1;if(m===S.coinCrash)return -0.6;return gauss()*0.22+(m<S.coinCrash?0.06:0);});
  S.payCut=S.mode==='easy'?0:5+Math.floor(rnd()*4); S.payCut2=S.payCut+2;
  S.birthday=2+Math.floor(rnd()*9);
  S.rewinds=M().rewinds; S.month=1;
  S.fl=(typeof FLH!=='undefined')?FLH.wallet(1500):null; S.lendNeed=0;
  startMonth(); S.screen='month'; save(); ping('start'); render();
}

app.addEventListener('click',e=>{
  const t=e.target.closest('button'); if(!t) return; const d=t.dataset;
  if(t.id==='toSetup'){ const cp=CP(); const n=cp?cp.name:(($('#nm')&&$('#nm').value)||'').trim(); const cc=(cp?(cp.code||''):(($('#cc')&&$('#cc').value)||'')).toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,12);
    S.name=n; S.classCode=cc; P=loadProfile(n); newYear(); S.name=n; S.classCode=cc; go('setup'); return; }
  if(t.id==='resume'){ const sv=loadSave(); if(sv){ S=sv; P=loadProfile(S.name); seedRng('m'+S.month+'|resume'); render(); } return; }
  if(d.char&&!t.disabled){ S.charId=d.char; render(); return; }
  if(d.mode&&!t.disabled){ S.mode=FM()||d.mode; render(); return; }
  if(d.year){ S.yearType=d.year; render(); return; }
  if(t.id==='toCollection'){ S.colBack=S.screen; go('collection'); return; }
  if(t.id==='colBack'){ go(S.colBack||'setup'); return; }
  if(t.id==='toQuiz'){ const yc=$('#yc'); S.yearCode=yc?(yc.value||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,20):''; clearSave(); S.qi=0; S.pre=[]; S.post=[]; go('prequiz'); return; }
  if(d.q!==undefined){ const w=S.screen==='prequiz'?'pre':'post'; if(S[w][S.qi]===undefined){S[w][S.qi]=+d.q;render();} return; }
  if(t.id==='qnext'){
    if(S.qi<QUIZ.length-1){S.qi++;render();return;}
    if(S.screen==='prequiz'){ beginYear(); } else { record(); clearSave(); go('summary'); }
    return;
  }
  if(t.id==='accept'){ S.m.accepted=true; render(); return; }
  if(t.id==='decline'){ S.m.declined=true; S.step='alloc'; render(); return; }
  if(d.cancel){ const r=S.recurring.find(x=>x.id===d.cancel); if(r){ S.recurring=S.recurring.filter(x=>x!==r); S.m.pool+=r.amt; S.allocTotal+=r.amt; S.m.out=S.m.out.filter(o=>o[0]!==r.name); S.notes.push(`Cancelled ${r.name}. That's ${R(r.amt)} a month back in your budget.`);} render(); return; }
  if(t.id==='toAlloc'){ S.step='alloc'; render(); return; }
  if(d.plan){ S.plan=d.plan; render(); return; }
  if(d.m){ const k=d.m, min=k==='savings'?S.allocMinSav:0; S.alloc[k]=Math.max(min,S.alloc[k]-10); render(); return; }
  if(d.p){ S.alloc[d.p]+=10; render(); return; }
  if(t.id==='autoFill'){
    const m=S.month, p=PLANS[S.plan], need={transport:taxiFare(m)*4,food:lunch(m)*4,data:p.per==='week'?planPrice(S.plan,m)*4:planPrice(S.plan,m)};
    let free=S.allocTotal-S.allocMinSav; S.alloc={transport:0,data:0,food:0,savings:S.allocMinSav,fun:0};
    for(const k of ['transport','food','data']){const x=Math.min(need[k],free);S.alloc[k]=x;free-=x;}
    S.alloc.fun=free; render(); return;
  }
  if(t.id==='go'){ S.jars=Object.assign({},S.alloc); S.step='costs'; save(); render(); return; }
  if(t.id==='pay'){ payWeek(); return; }
  if(d.c!==undefined&&S.outcome===null){ choose(+d.c,false); return; }
  if(t.id==='enext'){ try{speechSynthesis.cancel();}catch(err){} afterEvent(); return; }
  if(t.id==='speak'){ speakEvent(); return; }
  if(d.lang){ setLang(d.lang); return; }
  if(t.id==='lowdata'){ setLowData(!LOWDATA); return; }
  if(d.buy){ if(S.jars.savings>=50){ invFromSav(d.buy,50); } render(); return; }
  if(d.sell){ const k=d.sell, x=Math.min(50,S.inv[k]); S.inv[k]-=x; S.jars.savings+=x; S.m.movedToInv-=x; render(); return; }
  if(t.id==='rewind'){ rewind(); return; }
  if(t.id==='nextMonth'){ nextMonth(); return; }
  if(t.id==='toPost'){ S.qi=0; go('postquiz'); return; }
  if(t.id==='toBoard'){ S.screen='board'; loadBoard(); return; }
  if(t.id==='boardBack'){ go('summary'); return; }
  if(t.id==='again'){ newYear(); go('home'); return; }
  if(t.id==='toDash'){ go('dash'); return; }
  if(t.id==='clearRuns'){ clearAllRuns(); return; }
  if(t.id==='quit'){ save(); S.screen='home'; render(); return; }
});
app.addEventListener('change',e=>{ if(e.target.id==='dashClass'){ S.dashClass=e.target.value; S.funnelCache=null; render(); } });
app.addEventListener('input',e=>{
  const k=e.target.dataset&&e.target.dataset.r; if(!k) return;
  S.alloc[k]=+e.target.value;
  e.target.closest('.alloc').querySelector('.stepper span').textContent=R(S.alloc[k]);
  const left=allocLeft(), el=$('#totbox');
  el.className='total '+(left===0?'ok':'no');
  el.innerHTML=`<span>${left===0?'✓ Every rand has a job':left>0?'Still to allocate':'Over budget by'}</span><span>${left===0?R(S.allocTotal):R(Math.abs(left))}</span>`;
  $('#go').disabled=left!==0;
});
function record(){
  const pre=S.pre.reduce((a,v,i)=>a+(v===QUIZ[i].a?1:0),0), post=S.post.reduce((a,v,i)=>a+(v===QUIZ[i].a?1:0),0), F=S.final||{};
  saveRun({name:S.name,classCode:S.classCode,character:S.charId,mode:S.mode,yearType:S.yearType,pre,post,nw:F.nw,score:F.score,avgH:F.avgH,stars:F.stars,
    scamsSpotted:S.scamsSpotted,scamLost:S.scamLost,invested:S.inv.fund>0,shark:S.sharkUsed,bnpl:S.bnplUsed,goal1:!!F.g1,goal2:!!F.g2,
    rep:S.rep,know:S.know,xp:S.xpYear,level:levelIdx(P.xp)+1,yearCode:S.yearCode,ev:S.evLog,monthSecs:S.monthSecs,hByMonth:S.hByMonth||[],evT:Object.fromEntries(Object.keys(S.evLog||{}).map(id=>[id,String((E[id]&&E[id].title)||id).slice(0,80)])),qz:QUIZ.map((q,i)=>({q:q.q,pre:S.pre[i]===q.a,post:S.post[i]===q.a})),lang:LANG,at:Date.now(),
    ...(typeof FLH!=='undefined'&&S.fl?FLH.summary(S.fl, baseHealth()):{})});
}

/* ---------- storage + facilitator login ----------
   Served by server.py  -> results go to the shared database; login is checked on the server.
   Opened any other way -> offline demo: results stay in this browser, demo login below. */
const GAME_ID='budget-year';
const DEMO_USER='admin', DEMO_PASS='p4ssw0rd'; // offline demo only; the server has its own users
let API=false, AUTH=false, ME='', loginErr='', REMOTE=[], dashMsg='';
const _localLoad=loadRuns, _localSave=saveRun;
function _localClear(){ try{ localStorage.removeItem(RUNS_KEY); }catch(e){} }
async function api(path,opt){
  const r=await fetch(path,Object.assign({credentials:'same-origin',headers:{'Content-Type':'application/json'}},opt||{}));
  let j=null; try{ j=await r.json(); }catch(e){}
  if(!r.ok){ const err=new Error((j&&j.error)||r.statusText); err.status=r.status; throw err; }
  return j;
}
loadRuns=function(){ return API?REMOTE:_localLoad(); };
const OUTBOX='moneymoves_outbox_v1';
function onServerOrigin(){ try{ return localStorage.getItem('moneymoves_server_origin')===location.origin; }catch(e){ return false; } }
function queueOut(r){ try{ const q=JSON.parse(localStorage.getItem(OUTBOX)||'[]'); q.push({game:GAME_ID,name:r.name||'',data:r}); localStorage.setItem(OUTBOX,JSON.stringify(q)); }catch(e){} }
async function flushOutbox(){
  let q=[]; try{ q=JSON.parse(localStorage.getItem(OUTBOX)||'[]'); }catch(e){}
  if(!q.length) return; const keep=[];
  for(const it of q){ try{ await api('/api/runs',{method:'POST',body:JSON.stringify(it)}); }catch(e){ keep.push(it); } }
  try{ localStorage.setItem(OUTBOX,JSON.stringify(keep)); }catch(e){}
}
saveRun=function(r){
  if(!API){ _localSave(r); if(onServerOrigin()) queueOut(r); return; }   // offline on our server: upload later
  api('/api/runs',{method:'POST',body:JSON.stringify({game:GAME_ID,name:r.name||'',data:r})})
    .catch(()=>{ _localSave(r); queueOut(r); });
};
async function refreshRuns(){
  if(!API||!AUTH) return;
  try{ const j=await api('/api/runs?game='+GAME_ID); REMOTE=j.runs.map(x=>Object.assign({},x.data,{name:x.name})); dashMsg=''; }
  catch(e){ if(e.status===401){ AUTH=false; loginErr='Your session ended. Please log in again.'; } else dashMsg='Could not load results from the server.'; }
}
function clearAllRuns(){
  if(!API){ _localClear(); render(); return; }
  api('/api/runs?game='+GAME_ID,{method:'DELETE'}).then(()=>{ REMOTE=[]; render(); })
    .catch(e=>{ dashMsg='Could not clear results: '+e.message; render(); });
}
(async()=>{
  try{
    const ctl=new AbortController(); const tm=setTimeout(()=>ctl.abort(),2500);
    const r=await fetch('/api/health',{signal:ctl.signal,credentials:'same-origin'}); clearTimeout(tm);
    const j=await r.json(); API=!!(j&&j.app==='moneymoves');
  }catch(e){ API=false; }
  if(API){ try{ localStorage.setItem('moneymoves_server_origin',location.origin); }catch(e){} flushOutbox(); try{ const me=await api('/api/me'); AUTH=true; ME=me.username; await refreshRuns(); }catch(e){} if(S.screen==='dash') render(); }
})();
const _dashView=V.dash;
V.dash=function(){
  if(!AUTH) return `<section class="card fade" style="max-width:420px;margin:0 auto">
    <span class="tag">Facilitator view</span><h2>Log in</h2>
    <p class="muted small">For teachers and programme staff only.${API?'':' <b>Offline demo mode.</b>'}</p>
    <form id="loginForm" autocomplete="off">
      <label class="small" style="font-weight:800" for="lu">Username</label>
      <input type="text" id="lu" autocapitalize="off" spellcheck="false" style="margin:4px 0 12px">
      <label class="small" style="font-weight:800" for="lp">Password</label>
      <input type="password" id="lp" style="margin:4px 0 12px;width:100%;padding:12px 14px;border-radius:12px;border:2px solid var(--line);font:inherit;font-weight:700">
      ${loginErr?`<div class="warn" style="margin:0 0 12px">${loginErr}</div>`:''}
      <button class="btn teal block" type="submit">Log in →</button>
    </form>
    <p style="text-align:center;margin-top:12px"><button class="linkbtn" id="loginBack">← Back to the game</button></p>
  </section>`;
  const banner = API
    ? `<div class="tip small" style="margin:0 0 12px">🟢 Connected to the Choko server · signed in as <b>${esc(ME)}</b> · results from every device. <a href="/api/runs.csv?game=${GAME_ID}">Download CSV</a></div>`
    : (onServerOrigin()
        ? `<div class="warn small" style="margin:0 0 12px">📴 You're offline. Showing plays from this device. New results will upload when the server is reachable again.</div>`
        : `<div class="warn small" style="margin:0 0 12px">Offline demo mode: showing plays from this device only. Run server.py to collect results from every device.</div>`);
  return banner + (dashMsg?`<div class="warn" style="margin:0 0 12px">${esc(dashMsg)}</div>`:'') + _dashView()
    + `<p style="text-align:center;margin-top:12px"><button class="linkbtn" id="logout">Log out</button></p>`;
};
app.addEventListener('submit',async e=>{
  if(e.target.id!=='loginForm') return;
  e.preventDefault();
  const u=(document.getElementById('lu').value||'').trim(), p=document.getElementById('lp').value||'';
  if(API){
    try{ const j=await api('/api/login',{method:'POST',body:JSON.stringify({username:u,password:p})}); AUTH=true; ME=j.username; loginErr=''; await refreshRuns(); }
    catch(err){ loginErr = err.status===429 ? 'Too many attempts. Wait 5 minutes and try again.' : 'Wrong username or password.'; }
  } else {
    if(u===DEMO_USER && p===DEMO_PASS){ AUTH=true; ME=u; loginErr=''; } else loginErr='Wrong username or password.';
  }
  render(); if(!AUTH){ const el=document.getElementById('lp'); el&&el.focus(); }
});
app.addEventListener('click',e=>{
  const t=e.target.closest('button'); if(!t) return;
  if(t.id==='logout'){ if(API) api('/api/logout',{method:'POST'}).catch(()=>{}); AUTH=false; ME=''; REMOTE=[]; loginErr=''; render(); }
  if(t.id==='loginBack'){ loginErr=''; S.screen='home'; render(); }
  if(t.id==='toDash' && API && AUTH) refreshRuns().then(()=>{ if(S.screen==='dash') render(); });
});
document.getElementById('dashLink').addEventListener('click',()=>{ if(API&&AUTH) refreshRuns().then(()=>{ if(S.screen==='dash') render(); }); });


function _boot(){ render(); setTimeout(()=>{ try{ if(API&&'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{}); }catch(e){} },2500); }
$('#dashLink').addEventListener('click',()=>{ if(['month','monthEnd'].includes(S.screen)) save(); clearTimer(); go('dash'); });
/* Back button: The Year already saves itself every week, so the shared save just triggers that */
window.FinLitGame={ where:()=>['month','monthEnd'].includes(S.screen)?'Month '+S.month:({prequiz:'Quiz before',postquiz:'Quiz after'}[S.screen]||S.screen), inProgress:()=>['month','monthEnd'].includes(S.screen), save:()=>{ clearTimer(); save(); return null; } };
_boot();
if(window.FLI18N&&FLI18N.ready) FLI18N.ready.then(()=>{ if(S&&S.screen==='home') render(); });
})();
