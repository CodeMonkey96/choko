/* Choko service worker: lets the games load offline after one online visit.
   Pages: network first (so updates arrive), cache as fallback. API calls are never cached. */
const CACHE='finlit-v24';
const PAGES=['./','index.html','money-year.html','data-airtime-budget.html','scam-spotter.html','bank-match.html','jse-climb.html','me.html','certificate.html','lessons.html','facilitator.html','brand.html',
  'choko-runs.js','finlit-money.js','finlit-games.css','finlit-hud.js','finlit-nav.js','finlit-profile.js','finlit-quiz.js','finlit-i18n.js','finlit-learn.js','choko-login.js','js/bank-match-2.js','js/bank-match.js','js/certificate.js','js/data-airtime-budget-2.js','js/data-airtime-budget.js','js/facilitator.js','js/hq.js','js/index.js','js/qrcode.js','js/jse-climb-2.js','js/jse-climb.js','js/lessons.js','js/map.js','js/me.js','js/money-year-2.js','js/money-year-3.js','js/money-year.js','js/playground.js','js/report.js','js/scam-spotter-2.js','js/scam-spotter.js','map.html','playground.html','i18n/core.js','i18n/budget.js','i18n/scam.js','i18n/year1.js','i18n/year2.js','i18n/year3.js','manifest.webmanifest','choko-style.js','fonts/fonts.css','css/bank-match.css','css/brand.css','css/certificate.css','css/data-airtime-budget.css','css/facilitator.css','css/hq.css','css/index.css','css/jse-climb.css','css/lessons.css','css/map.css','css/me.css','css/money-year.css','css/playground.css','css/print-code.css','css/report.css','css/scam-spotter.css',
  'brand/icon.svg','brand/logo.svg','brand/icon-180.png','brand/icon-192.png','brand/icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PAGES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET') return;
  if(url.origin===location.origin && url.pathname.startsWith('/api/')) return;           // never cache data
  if(url.origin!==location.origin) return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{ const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); return r; })
    .catch(()=>caches.match(e.request).then(hit=>hit||caches.match('index.html'))));
});
