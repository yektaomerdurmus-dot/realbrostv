// Her haber için Google'ın okuyabileceği ayrı sayfa + sitemap.xml + robots.txt üretir.
// Çalıştır: node araclar/sayfalar.js
const fs=require("fs"),path=require("path");
const kok=path.join(__dirname,"..");global.window={};
require(path.join(kok,"haberler.js"));try{require(path.join(kok,"arsiv.js"))}catch(_){}
const H=[...window.HABERLER,...(window.ARSIV||[])];
const SITE="https://realbrostv.com";
const dil=require("./diller.js");
const idx=fs.readFileSync(path.join(kok,"index.html"),"utf8");
const css=idx.slice(idx.indexOf("<style>")+7,idx.indexOf("</style>"));
const e=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ay=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const tr=d=>{const[y,m,g]=d.split("-");return `${+g} ${ay[m-1]} ${y}`};
const yt=u=>(String(u||"").match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)||[])[1];
const gorsel=h=>h.gorsel?h.gorsel:(yt(h.video)?`https://i.ytimg.com/vi/${yt(h.video)}/maxresdefault.jpg`:`${SITE}/img/k_${h.id}.jpg`);
function gomme(l,tr=true){return (l||[]).map(u=>{const y=(String(u).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)||[])[1],x=(String(u).match(/(?:x|twitter)\.com\/\w+\/status\/(\d+)/)||[])[1],g=(String(u).match(/instagram\.com\/(?:p|reel)\/([\w-]+)/)||[])[1];
  if(y)return `<iframe class="video" src="https://www.youtube.com/embed/${y}" allowfullscreen loading="lazy" title="Video"></iframe>`;
  if(!x&&!g)return "";
  return `<div class="gomX"><iframe ${x?`data-x="${x}" `:""}src="${x?`https://platform.twitter.com/embed/Tweet.html?id=${x}&lang=tr&dnt=true`:`https://www.instagram.com/p/${g}/embed/`}" allowfullscreen loading="lazy" title="${x?"X paylaşımı":"Instagram paylaşımı"}"></iframe><a href="${u}" target="_blank" rel="noopener">${tr?`Videoyu ${x?"X'te":"Instagram'da"} aç`:`▶ ${x?"X":"Instagram"}`} ›</a></div>`}).join("")}
const boy=`addEventListener("message",m=>{if(m.origin!=="https://platform.twitter.com")return;const t=m.data&&m.data["twttr.embed"];if(!t||t.method!=="twttr.private.resize")return;const b=t.params&&t.params[0]&&t.params[0].height;if(b>0)document.querySelectorAll(".gomX iframe[data-x]").forEach(f=>{if(f.contentWindow===m.source)f.style.height=b+"px"})});`;
fs.mkdirSync(path.join(kok,"haber"),{recursive:true});
for(const h of H){
  const url=`${SITE}/haber/${h.id}.html`, g=gorsel(h);
  const ks=[h.kaynak,h.kaynak2].filter(Boolean).map(k=>`<a href="${e(k.url)}" target="_blank" rel="noopener">${e(k.ad)}</a>`).join(" · ");
  const v=yt(h.video);
  const ld={"@context":"https://schema.org","@type":"NewsArticle",headline:h.baslik,description:h.ozet,image:[g],datePublished:h.tarih,author:{"@type":"Organization",name:"Real Bros"},publisher:{"@type":"Organization",name:"Real Bros Journal",logo:{"@type":"ImageObject",url:`${SITE}/img/realbros-logo.png`}},mainEntityOfPage:url};
  const html=`<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(h.baslik)} | Real Bros Journal</title>
<meta name="description" content="${e(h.ozet)}"><link rel="canonical" href="${url}">${dil.hreflang(h.id)}
<meta property="og:type" content="article"><meta property="og:site_name" content="Real Bros TV"><meta property="og:title" content="${e(h.baslik)}"><meta property="og:description" content="${e(h.ozet)}"><meta property="og:image" content="${e(g)}"><meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(h.baslik)}"><meta name="twitter:description" content="${e(h.ozet)}"><meta name="twitter:image" content="${e(g)}">
<link rel="icon" href="/img/realbros-logo-160.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#0B1438">
<link rel="apple-touch-icon" href="/uygulama/ikon-180.png">
<meta name="apple-mobile-web-app-title" content="Real Bros">
<link href="/yazitipi/yazitipi.css" rel="stylesheet">
<link href="/uygulama.css?v=0201" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${css}</style></head><body>
<div class="ust"><div class="wrap"><span>${tr(h.tarih)}</span><span>Kimseden korkmuyoruz<span class="slg2"> · Doğruları haykırmaktan vazgeçmeyeceğiz</span></span></div></div>${dil.dilBar("tr",h.id)}
<header class="mast"><div class="wrap"><a href="/" class="logo"><img class="amblem" src="/img/realbros-logo-320.png" alt="REAL BRO'S logo"><div><b class="cond"><span class="altin">Real Bros</span> <span class="kirmizi">Journal</span></b><small>MADRID'İN NABZI</small></div></a></div></header>
<div class="menuBar"><div class="wrap"><nav><a href="/">Manşet</a><a href="/#/k/ARDA GÜLER">Arda Güler</a><a href="/#/k/REAL MADRID" lang="es">Real Madrid</a><a href="/#/k/KENAN YILDIZ">Kenan Yıldız</a><a href="/#/k/NBA">Alperen Şengün</a><a href="/#/k/KÖŞE YAZISI">Köşe Yazısı</a><a href="/#/maclar">Maçlar</a><a href="/kanal.html">Real Bros TV</a><a class="abone" href="https://www.youtube.com/@REALBROS07">YouTube</a></nav></div></div>
<article class="makale">${h.iddia?'<span class="etiket iddia">İDDİA</span>':""}<span class="etiket">${e(h.kategori)}</span>
<h1>${e(h.baslik)}</h1><div class="ozet">${e(h.ozet)}</div><div class="meta">${tr(h.tarih)} · ${e(h.yazar||"Real Bros")}</div>
${v?`<iframe class="video" src="https://www.youtube.com/embed/${v}" allowfullscreen loading="lazy" title="${e(h.baslik)}"></iframe>`:`<img class="kapakImg" src="${e(g)}" alt="${e(h.baslik)}">`}
${h.fotoKredi?`<div class="meta" style="margin-top:-12px">${e(h.fotoKredi)}</div>`:""}
<div class="govde">${(h.metin||[]).map((p,i)=>`<p>${e(p)}</p>${i===0?gomme(h.gomme):""}`).join("")}</div>
${h.buton?`<p><a class="btn k" href="${e(h.buton.url)}" target="_blank" rel="noopener">${e(h.buton.ad)}</a></p>`:""}
${ks?`<div class="kutu">Kaynak: ${ks}</div>`:""}
<div class="butonlar"><a class="btn k" href="https://www.youtube.com/@REALBROS07?sub_confirmation=1">Abone ol</a><a class="btn" href="/">Tüm haberler</a></div></article>
<footer><div class="wrap"><div><div class="slogan"><span lang="es">Real Madrid</span>'i sadece izlemiyoruz.</div>Analiz yapıyoruz, yorum yapıyoruz, sizlere sunuyoruz.</div><div>Derleyen: <b>REAL BRO'S</b><br>© 2026 Tüm hakları Real Bros'a aittir.<br><a href="/gizlilik.html" style="text-decoration:underline">Gizlilik</a></div></div></footer>
${h.gomme?`<script>${boy}</script>`:""}<script src="/uygulama.js?v=0201"></script>
</body></html>`;
  fs.writeFileSync(path.join(kok,"haber",h.id+".html"),html);
}
const dilAdres=dil.uret(kok,H,css,gorsel,gomme,boy);
const bugun=new Date().toISOString().slice(0,10);
const sm=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}/</loc><lastmod>${bugun}</lastmod><changefreq>daily</changefreq></url>\n<url><loc>${SITE}/kanal.html</loc></url>\n<url><loc>${SITE}/gizlilik.html</loc></url>\n`+H.map(h=>`<url><loc>${SITE}/haber/${h.id}.html</loc><lastmod>${h.tarih}</lastmod></url>`).join("\n")+"\n"+dilAdres.map(([y,t])=>`<url><loc>${SITE}${y}</loc>${t?`<lastmod>${t}</lastmod>`:""}</url>`).join("\n")+"\n</urlset>\n";
fs.writeFileSync(path.join(kok,"sitemap.xml"),sm);
fs.writeFileSync(path.join(kok,"robots.txt"),`User-agent: *\nAllow: /\nDisallow: /index_ESKI_2212.html\nDisallow: /onizleme.html\nSitemap: ${SITE}/sitemap.xml\n`);
console.log("sayfa:",H.length);
