// Her dil için /en/, /de/ ... altında ana sayfa ve haber sayfaları üretir. Önce sayfalar.js çalışır, bunu o çağırır.
const fs=require("fs"),path=require("path");
const {DILLER,UI}=require("../diller/arayuz.js"),C=require("../diller/haberler.js");
const SITE="https://realbrostv.com";
const e=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// Arapçada "2010-11" gibi rakamlar ters dönmesin.
const rakam=(d,x)=>d==="ar"?x.replace(/\d+-\d+/g,"\u2066$&\u2069"):x;
for(const h of Object.values(C)) if(h.ar) h.ar=h.ar.map(x=>rakam("ar",x));
const kodlar=DILLER.map(d=>d[0]);
const yol=(d,id)=>(d==="tr"?"":"/"+d)+(id?`/haber/${id}.html`:"/");
const var_=(d,id)=>d==="tr"||!!(C[id]&&C[id][d]);
// Dil çubuğu: haberin o dilde çevirisi varsa oraya, yoksa o dilin ana sayfasına gider.
exports.dilBar=(aktif,id)=>`<nav class="dilBar" aria-label="Dil / Language"><div class="wrap">${DILLER.map(([k,ad])=>`<a href="${yol(k,id&&var_(k,id)?id:"")}" lang="${k}" hreflang="${k}"${k===aktif?' class="aktif" aria-current="true"':""}>${ad}</a>`).join("")}</div></nav>`;
exports.hreflang=id=>[...kodlar.filter(k=>!id||var_(k,id)).map(k=>`<link rel="alternate" hreflang="${k}" href="${SITE}${yol(k,id)}">`),`<link rel="alternate" hreflang="x-default" href="${SITE}${yol("tr",id)}">`].join("");
exports.uret=(kok,H,css,gorsel,gomme,boy)=>{
  const adres=[];
  const tur=gorsel;
  for(const d of kodlar.slice(1)){
    const gorsel=h=>fs.existsSync(path.join(kok,"img",d,`k_${h.id}.jpg`))?`${SITE}/img/${d}/k_${h.id}.jpg`:tur(h);
    const u=UI[d],L=H.filter(h=>var_(d,h.id)).sort((a,b)=>b.tarih.localeCompare(a.tarih));
    const tarih=t=>new Date(t+"T12:00:00Z").toLocaleDateString(u.yer,{day:"numeric",month:"long",year:"numeric"});
    const meta=h=>`<div class="meta">${tarih(h.tarih)} · Real Bros</div>`;
    const etiket=h=>(h.iddia?`<span class="etiket iddia">${e(u.iddia)}</span>`:"")+`<span class="etiket">${e(h.kategori)}</span>`;
    const sayfa=(id,baslik,ozet,img,ic,ek="")=>`<!doctype html><html lang="${d}"${d==="ar"?' dir="rtl"':""}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(baslik)}</title><meta name="description" content="${e(ozet)}"><link rel="canonical" href="${SITE}${yol(d,id)}">
${exports.hreflang(id)}
<meta property="og:type" content="${id?"article":"website"}"><meta property="og:site_name" content="Real Bros TV"><meta property="og:title" content="${e(baslik)}"><meta property="og:description" content="${e(ozet)}"><meta property="og:image" content="${e(img)}"><meta property="og:url" content="${SITE}${yol(d,id)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/realbros-logo-160.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#0B1438"><link rel="apple-touch-icon" href="/uygulama/ikon-180.png">
<link href="/yazitipi/yazitipi.css" rel="stylesheet"><link href="/uygulama.css?v=2415" rel="stylesheet">${ek}
<style>${css}</style><link href="/diller/diller.css?v=2412" rel="stylesheet"></head><body>
<div class="ust"><div class="wrap"><span>${e(u.slogan)}</span></div></div>${exports.dilBar(d,id)}
<header class="mast"><div class="wrap"><a href="/${d}/" class="logo"><img class="amblem" src="/img/realbros-logo-320.png" alt="REAL BRO'S logo"><div><b class="cond" dir="ltr"><span class="altin">Real Bros</span> <span class="kirmizi">Journal</span></b><small>${e(u.nabiz)}</small></div></a></div></header>
<div class="menuBar"><div class="wrap"><nav><a href="/${d}/">${e(u.manset)}</a><a href="/${d}/#haberler">${e(u.gundem)}</a><a href="/${d}/#maclar">${e(u.maclar)}</a><a class="abone" href="https://www.youtube.com/@REALBROS07">YouTube</a></nav></div></div>
${ic}
<footer><div class="wrap"><div><div class="slogan">${e(u.alt1)}</div>${e(u.alt2)}</div><div>${e(u.derleyen)}: <b>REAL BRO'S</b><br>© 2026 ${e(u.hak)}<br><a href="/gizlilik.html" style="text-decoration:underline">${e(u.gizlilik)}</a></div></div></footer>
<script src="/uygulama.js?v=2415"></script></body></html>`;
    const kart=(h,s="kart",b="h3")=>{const [bas,oz]=C[h.id][d];return `<a class="${s}" href="${yol(d,h.id)}"><img src="${e(gorsel(h))}" alt=""><div class="ic">${etiket(h)}<${b}>${e(bas)}</${b}>${s==="lead"?`<p>${e(oz)}</p>`:""}${meta(h)}</div></a>`};
    const klasor=path.join(kok,d,"haber");fs.mkdirSync(klasor,{recursive:true});
    const cev={"Deplasman":u.dep,"Kral Kupası":u.kupa,"Şampiyonlar Ligi":u.sl};
    // Maç saatleri okuyanın kendi saatine göre tarayıcıda yazılır.
    const macJs=`<script src="/maclar.js"></script><script>(()=>{const C=${JSON.stringify(cev)},y=${JSON.stringify(u.yer)},t=s=>C[s]||s;
document.getElementById("macListe").innerHTML=MACLAR.filter(m=>+new Date(m.bas)+108e5>Date.now()).slice(0,6).map(m=>{const g=new Date(m.bas);return '<div class="mac"><div><b><bdi dir="ltr">'+m.mac+'</bdi></b><br><span>'+t(m.tur)+' · '+t(m.yer)+'</span></div><span>'+g.toLocaleDateString(y,{weekday:"long",day:"numeric",month:"long"})+'<br>'+(m.saatBelli===false?${JSON.stringify(u.belirsiz)}:g.toLocaleTimeString(y,{hour:"2-digit",minute:"2-digit"}))+'</span></div>'}).join("")})()</script>`;
    const ana=`<div class="aileBant"><div class="wrap"><b>${e(u.aile)}</b><span>${e(u.dil10)}</span><p>${e(u.app)} <a href="mailto:realbrostvofficial@gmail.com?subject=Ben%20var%C4%B1m">${e(u.varim)}</a></p></div></div><div class="wrap"><section class="ust3" id="haberler">${L[0]?kart(L[0],"lead","h2"):""}<div class="yanKol">${L.slice(1,3).map(h=>kart(h)).join("")}</div></section>
${L.length>3?`<div class="bolum"><span>${e(u.gundem)}</span></div><div class="izgara">${L.slice(3).map(h=>kart(h)).join("")}</div>`:""}
<div class="bolum" id="maclar"><span>${e(u.sira)}</span></div><p class="meta" style="margin:0 0 10px;font-size:14px;color:var(--soluk)">${e(u.saatNot)}</p><div class="blok macBuyuk" id="macListe"></div>
<div class="tvBant"><div><h3>Real Bros <span>TV</span></h3><p>${e(u.kanal)}</p></div><a href="https://www.youtube.com/@REALBROS07" target="_blank" rel="noopener">${e(u.git)}</a></div></div>${macJs}`;
    fs.writeFileSync(path.join(kok,d,"index.html"),sayfa("",`Real Bros TV – ${u.nabiz}`,u.tanim,SITE+"/img/realbros-logo.png",ana));adres.push([yol(d,""),L[0]&&L[0].tarih]);
    for(const h of L){
      const [bas,oz,...p]=C[h.id][d],g=gorsel(h);
      const ks=[h.kaynak,h.kaynak2].filter(Boolean).map(k=>`<a href="${e(k.url)}" target="_blank" rel="noopener"><bdi>${e(k.ad)}</bdi></a>`).join(" · ");
      const ld=JSON.stringify({"@context":"https://schema.org","@type":"NewsArticle",inLanguage:d,headline:bas,description:oz,image:[g],datePublished:h.tarih,author:{"@type":"Organization",name:"Real Bros"},publisher:{"@type":"Organization",name:"Real Bros Journal"},mainEntityOfPage:SITE+yol(d,h.id)});
      fs.writeFileSync(path.join(klasor,h.id+".html"),sayfa(h.id,`${bas} | Real Bros Journal`,oz,g,`<article class="makale">${etiket(h)}<h1>${e(bas)}</h1><div class="ozet">${e(oz)}</div>${meta(h)}<img class="kapakImg" src="${e(g)}" alt=""><div class="govde">${p.map((x,i)=>`<p>${e(x)}</p>${i===0?gomme(h.gomme,false).replace("&lang=tr","&lang="+d):""}`).join("")}</div>${ks?`<div class="kutu">${e(u.kaynak)}: ${ks}</div>`:""}<div class="butonlar"><a class="btn k" href="https://www.youtube.com/@REALBROS07?sub_confirmation=1">${e(u.abone)}</a><a class="btn" href="/${d}/">${e(u.tum)}</a></div></article>`,`<script type="application/ld+json">${ld}</script>${h.gomme?`<script>${boy}</script>`:""}`));
      adres.push([yol(d,h.id),h.tarih]);
    }
  }
  return adres;
};
