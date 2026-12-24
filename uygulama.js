// Telefon uygulaması parçası: alt menü, "telefona ekle" kutusu, çevrimdışı çalışma. Her sayfada aynı dosya.
(()=>{
const sakla=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(_){return null}};
const ik={n:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.600 5.600c3.600 3.600 3.600 9.200 0 12.800M18.400 5.600c-3.600 3.600-3.600 9.200 0 12.800"/>',m:'<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',a:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.700l1.100-6.100L3.200 9.400l6.100-.8z"/>',f:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',k:'<path d="M4 20l1-5L16 4l4 4L9 19z"/>',t:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>'};
const n=document.createElement("nav");n.className="altMenu";n.setAttribute("aria-label","Uygulama menüsü");
const D={en:["Home","News","Fixtures"],es:["Portada","Noticias","Partidos"],ar:["الرئيسية","الأخبار","المباريات"],de:["Start","News","Spiele"],ru:["Главная","Новости","Матчи"],nl:["Home","Nieuws","Wedstrijden"],fr:["Accueil","Infos","Matchs"],pt:["Início","Notícias","Jogos"],it:["Home","Notizie","Partite"]},dk=document.documentElement.lang,dy=D[dk];
n.innerHTML=(dy?[["m",`/${dk}/`,dy[0]],["k",`/${dk}/#haberler`,dy[1]],["f",`/${dk}/#maclar`,dy[2]],["t","https://www.youtube.com/@REALBROS07","YouTube"]]:[["m","/#/","Manşet"],["a","/#/k/ARDA GÜLER","Arda Güler"],["n","/#/k/NBA","NBA"],["f","/#/maclar","Maçlar"],["k","/#/k/KÖŞE YAZISI","Köşe"],["t","/kanal.html","TV"]]).map(([i,h,t])=>`<a href="${h}"><svg viewBox="0 0 24 24" aria-hidden="true">${ik[i]}</svg>${t}</a>`).join("");
document.body.append(n);
const aktif=()=>{const p=location.pathname.replace(/index\.html$/,""),h=decodeURIComponent(location.hash)||"#/";
  n.querySelectorAll("a").forEach(a=>{const g=decodeURI(a.getAttribute("href"));a.classList.toggle("aktif",dy?g===p+location.hash:p==="/"?g==="/"+h:g===p)})};
addEventListener("hashchange",aktif);aktif();
const da=document.querySelector(".dilBar .aktif");if(da){const k=da.parentElement;k.scrollLeft+=da.getBoundingClientRect().left-k.getBoundingClientRect().left-(k.clientWidth-da.offsetWidth)/2}
if("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(()=>{});
const kurulu=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
let istek=null;
const kutu=document.createElement("div");kutu.className="kurKutu";
window.rbKurKutu=()=>{ // ana sayfa her çizildiğinde çağrılır
  if(kurulu||sakla("rb-kur-kapat")||!(istek||ios)) return;
  const yer=document.getElementById("kurYeri"); if(!yer) return;
  kutu.innerHTML=`<img src="/img/realbros-logo-160.png" alt=""><div><b>Real Bros telefonunda olsun</b><p>${istek?"Bir dokunuşla ana ekranına ekle. Ücretsiz.":"Paylaş düğmesine bas, sonra <strong>Ana Ekrana Ekle</strong> de. Ücretsiz."}</p><div class="kurDug">${istek?'<button class="ekle">Telefona ekle</button>':""}<button class="sonra">Şimdi değil</button></div></div>`;
  kutu.querySelector(".sonra").onclick=()=>{sakla("rb-kur-kapat","1");kutu.remove()};
  const b=kutu.querySelector(".ekle"); if(b) b.onclick=async()=>{const i=istek;istek=null;i.prompt();await i.userChoice;kutu.remove()};
  yer.replaceChildren(kutu);
};
addEventListener("beforeinstallprompt",e=>{e.preventDefault();istek=e;rbKurKutu()});
addEventListener("appinstalled",()=>kutu.remove());
rbKurKutu();
})();
