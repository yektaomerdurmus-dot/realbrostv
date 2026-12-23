// REAL BRO'S uygulaması: önce internet (haber hep taze), internet yoksa son görülen sayfa.
const D="rb-v2", TEMEL=["/","/cevrimdisi.html","/haberler.js","/arsiv.js","/maclar.js","/videolar.js","/kanal.html","/uygulama.js","/uygulama.css","/yazitipi/yazitipi.css","/img/realbros-logo-160.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(D).then(c=>c.addAll(TEMEL)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==D).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  // Canlı yayın davet ve ses sayfalarına karışma.
  if(e.request.method!=="GET"||u.origin!==location.origin||/^\/(katil|ses)(\/|$)/.test(u.pathname)) return;
  const anahtar=u.origin+u.pathname; // ?v=... her seferinde yeni kayıt açmasın
  const sakla=r=>{ if(r.ok){const k=r.clone();e.waitUntil(caches.open(D).then(c=>c.put(anahtar,k)))} return r; };
  if(/^\/(img|yazitipi)\//.test(u.pathname)) e.respondWith(caches.match(anahtar).then(r=>r||fetch(e.request).then(sakla)));
  else e.respondWith(fetch(e.request).then(sakla).catch(async()=>await caches.match(anahtar)||(e.request.mode==="navigate"?caches.match("/cevrimdisi.html"):Response.error())));
});
