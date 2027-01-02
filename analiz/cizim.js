// RB ANALYTICS çizimleri. Hem ekran.html hem panel (index.html) kullanır.
(function(g){
const F="RB Montserrat,Montserrat,sans-serif",T="#19d3d6",L="#04122e",K="#e3263a",LOGO="/img/realbros-logo.png",BOS="—";
const kac=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// max: yazı bu genişliği aşarsa küçülür
const t=(x,y,s,m,o={})=>{m=String(m);if(o.max)s=Math.min(s,o.max/(m.length*.66));return `<text x="${x}" y="${y}" font-family="${F}" font-weight="${o.w||800}" font-size="${s}" fill="${o.c||"#fff"}" text-anchor="${o.a||"start"}"${o.x||""}>${kac(m)}</text>`};
const buyuk=s=>String(s||"").toLocaleUpperCase("tr");
// Eylem listesi: [anahtar, panel yazısı, iyi mi]
const EYLEM=[["dok","Sadece dokundu",1],["gol","Gol",1],["asist","Asist",1],["pas","Pas isabetli",1],["pasx","Pas hatalı",0],["uzun","Uzun top isabetli",1],["uzunx","Uzun top hatalı",0],["sut","Şut isabetli",1],["sutx","Şut dışarı",0],["cal","Çalım geçti",1],["calx","Çalım olmadı",0],["gpf","Gol pası fırsatı",1],["atak","Atak başlattı",1],["one","Topu öne taşıdı",1],["kaz","Top kazandı",1],["iki","İkili kazandı",1],["ikix","İkili kaybetti",0],["hava","Hava topu kazandı",1],["havax","Hava topu kaybetti",0],["faul","Faul aldı",1],["kay","Top kaybı",0],["teh","Tehlikeli kayıp",0],["kst","Kaybı rakibe şut oldu",0],["adam","Adamını kaçırdı",0],["sari","Sarı kart",0],["kir","Kırmızı kart",0]];
// Bunlar başka bir dokunuşun yorumu ya da topsuz olay: topla oynama sayısına girmez
const DOKUNUS_DEGIL=new Set(["ikix","havax","kst","adam","atak","sari","kir"]);
function say(ol){const n={};EYLEM.forEach(e=>n[e[0]]=0);ol.forEach(e=>n[e.e]=(n[e.e]||0)+1);
 const r={dok:ol.filter(e=>!DOKUNUS_DEGIL.has(e.e)).length};
 r.pasT=n.pas+n.pasx+n.uzun+n.uzunx+n.gpf+n.asist;r.pas=n.pas+n.uzun+n.gpf+n.asist;r.uzun=n.uzun;r.uzunT=n.uzun+n.uzunx;r.sut=n.sut+n.gol;r.sutT=r.sut+n.sutx;r.cal=n.cal;r.calT=n.cal+n.calx;
 r.iki=n.iki;r.ikiT=n.iki+n.ikix;r.hava=n.hava;r.havaT=n.hava+n.havax;r.kaz=n.kaz;r.kay=n.kay+n.teh+n.pasx+n.uzunx+n.calx;
 ["gol","asist","sari","kir","gpf","atak","one","faul","teh","kst","adam"].forEach(k=>r[k]=n[k]);return r}
const defs=`<defs><linearGradient id="z" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#123a8c"/><stop offset="1" stop-color="#0a2260"/></linearGradient><radialGradient id="rt"><stop offset="0" stop-color="${T}"/><stop offset="1" stop-color="${T}" stop-opacity="0"/></radialGradient><radialGradient id="rk"><stop offset="0" stop-color="${K}"/><stop offset=".45" stop-color="${K}" stop-opacity=".75"/><stop offset="1" stop-color="${K}" stop-opacity="0"/></radialGradient></defs>`;
const bas=(W,alt,d)=>`<image href="${LOGO}" x="24" y="10" width="88" height="110"/>${t(130,62,46,"RB ANALYTICS",{w:900})}${t(131,102,29,alt,{c:T,w:700})}`+(d.ornek?`<rect x="${W-264}" y="36" width="240" height="60" rx="8" fill="${K}"/>${t(W-144,78,34,"ÖRNEK",{a:"middle",w:900})}`:t(W-24,76,28,"Sayım ve puan: Real Bros",{a:"end",w:700,c:"#cfe0ff"}));
let sira=0;
function isi(x,y,w,h,k,ol){const id="c"+(sira++),p=ol.filter(e=>e.x!=null&&!DOKUNUS_DEGIL.has(e.e)),yog=p.map(a=>p.reduce((s,b)=>s+Math.exp(-((a.x-b.x)**2*2.4+(a.y-b.y)**2)/.018),0)),ust=Math.max(3,...yog);
 return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#z)"/><g clip-path="url(#${id})">${p.map(a=>`<circle cx="${x+a.x*w}" cy="${y+a.y*h}" r="${w*.1}" fill="url(#rt)" opacity="${p.length<15?.75:.45}"/>`).join("")}${p.map((a,i)=>yog[i]>ust*.6?`<circle cx="${x+a.x*w}" cy="${y+a.y*h}" r="${w*.065}" fill="url(#rk)" opacity="${p.length<15?.55:.28}"/>`:"").join("")}</g><g fill="none" stroke="#fff" stroke-width="${k}" opacity=".6"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><path d="M${x+w/2} ${y}V${y+h}"/><circle cx="${x+w/2}" cy="${y+h/2}" r="${h*.14}"/><rect x="${x}" y="${y+h*.22}" width="${w*.15}" height="${h*.56}"/><rect x="${x+w*.85}" y="${y+h*.22}" width="${w*.15}" height="${h*.56}"/></g>`}
const oy=d=>d.biz[d.sec]||{},ad=d=>buyuk(oy(d).ad||"Oyuncu"),ol=(d,y)=>d.olay.filter(e=>e.o===d.sec&&(!y||e.h===y));
// ---- sayfalar (kare, 1080x1080) ----
const S={};
S.logo=()=>`<image href="${LOGO}" x="270" y="200" width="540" height="680"/>`;
S.isi=d=>bas(1080,"Isı haritası",d)+t(24,200,62,ad(d),{w:900,max:1030})+t(24,250,36,"Topla nerede buluştu?",{c:"#cfe0ff",w:700})+isi(20,285,1040,674,5,ol(d))+`<path d="M24 1020h150m-26-20l26 20l-26 20" fill="none" stroke="#fff" stroke-width="8"/>`+t(200,1033,36,"Hücum yönü")+`<circle cx="620" cy="1020" r="20" fill="${T}"/>`+t(652,1033,36,"Az")+`<circle cx="790" cy="1020" r="20" fill="${K}"/>`+t(822,1033,36,"Çok");
S.top=d=>{const a=Math.max(0,Math.min(100,+d.top||0));let s=bas(1080,"Topa sahip olma",d)+t(540,235,62,"TOP KİMDE?",{a:"middle",w:900});
 if(!a)return s+t(540,600,46,"Sayı birazdan",{a:"middle"});
 const k=(x,v,m,bg,f)=>{const h=Math.max(130,620*Math.min(v,70)/70);return `<rect x="${x}" y="${900-h}" width="440" height="${h}" rx="16" fill="${bg}"/>`+t(x+220,900-h/2+50,Math.min(150,h*.9),"%"+v,{a:"middle",w:900,c:f})+t(x+220,975,46,buyuk(m),{a:"middle",w:900,max:440})};
 return s+k(70,a,d.bizAd||"Biz","#fff","#0b1b4d")+k(570,100-a,d.rakipAd||"Rakip","#c4202f","#fff")};
S.yari=d=>{const r=say(ol(d,1));const V=[[r.dok,"kez topla oynadı",T],[r.pasT,`pas attı, ${r.pas} isabetli`,T],[r.kaz,"kez top kazandı",T],[r.kay,"kez topu kaybetti",K]];
 return bas(1080,"İlk yarı",d)+t(24,196,58,ad(d),{w:900,max:600})+t(1056,194,40,"İLK YARI BİTTİ",{a:"end",c:T,w:900})+isi(150,222,780,440,4,ol(d,1))+V.map((v,i)=>{const y=684+i*95;return `<rect x="24" y="${y}" width="1032" height="85" rx="10" fill="#fff" opacity="${i%2?.06:.12}"/><rect x="24" y="${y}" width="150" height="85" rx="10" fill="${v[2]}"/>`+t(99,y+63,60,v[0],{a:"middle",w:900,c:v[2]===K?"#fff":L})+t(204,y+59,48,v[1])}).join("")};
S.dosya=d=>{const r=say(ol(d)),b=(a,c)=>c?a+"/"+c:BOS,y=r.pasT?Math.round(100*r.pas/r.pasT):0;
 const V=[[b(r.pas,r.pasT),"İsabetli pas"],[b(r.uzun,r.uzunT),"Uzun top"],[b(r.sut,r.sutT),"İsabetli şut"],[b(r.cal,r.calT),"Başarılı çalım"],r.gol||r.asist?[r.gol+" / "+r.asist,"Gol / asist"]:[r.gpf,"Gol pası fırsatı"],[r.atak,"Atak başlattı"],[r.one,"Topu öne taşıdı"],[r.kaz,"Kazandığı top"],[b(r.iki,r.ikiT),"İkili mücadele"],[b(r.hava,r.havaT),"Hava topu"],[r.faul,"Aldığı faul"],[r.kay,"Kaybettiği top",1]];
 return bas(1080,"Oyuncu dosyası",d)+t(24,200,60,ad(d),{w:900,max:700})+(oy(d).puan?`<rect x="756" y="140" width="300" height="78" rx="10" fill="${T}"/>`+t(906,198,54,"RB "+(oy(d).puan||""),{a:"middle",w:900,c:L}):"")+V.map((v,n)=>{const x=24+(n%3)*348,yy=238+Math.floor(n/3)*182;return `<rect x="${x}" y="${yy}" width="336" height="170" rx="14" fill="${v[2]?K:"#123a8c"}"/>`+t(x+168,yy+96,86,v[0],{a:"middle",w:900})+t(x+168,yy+146,34,v[1],{a:"middle",w:700})}).join("")+`<rect x="24" y="974" width="1032" height="86" rx="12" fill="#fff"/>`+t(540,1031,40,r.pasT?`${r.dok} kez topla oynadı, pas isabeti %${y}`:`${r.dok} kez topla oynadı`,{a:"middle",c:"#0b1b4d"})};
S.etki=d=>{const r=say(ol(d));let s=bas(1080,"Takıma etkisi",d)+t(24,200,60,ad(d),{w:900,max:1030});
 const kol=(x,m,bg,f,V)=>{s+=`<rect x="${x}" y="230" width="508" height="92" rx="14" fill="${bg}"/>`+t(x+254,290,40,m,{a:"middle",w:900,c:f});V.forEach((v,n)=>{const y=336+n*200;s+=`<rect x="${x}" y="${y}" width="508" height="186" rx="14" fill="#123a8c"/>`+t(x+254,y+104,104,v[0],{a:"middle",w:900,c:bg===K?"#ff8a95":T})+t(x+254,y+158,37,v[1],{a:"middle",w:700})})};
 kol(24,"ÖNE TAŞIDI",T,L,[[r.atak,"atak başlattı"],[r.one,"kez topu öne taşıdı"],[r.gpf+r.asist,"gol pozisyonu hazırladı"]]);
 kol(548,"ZORA SOKTU",K,"#fff",[[r.teh,"tehlikeli top kaybı"],[r.kst,"kaybı rakibe şut oldu"],[r.adam,"kez adamını kaçırdı"]]);
 return s+`<rect x="24" y="948" width="1032" height="112" rx="12" fill="#fff"/>`+t(540,1023,50,d.not||"Sizce takıma katkısı nasıldı?",{a:"middle",c:"#0b1b4d",w:900,max:980})};
// ---- ilk 11 ----
const YER=[[0,.5],[1,.1],[1,.367],[1,.633],[1,.9],[2,.3],[2,.7],[3,.14],[3,.5],[3,.86],[4,.5]];
const ton=v=>{v=parseFloat(String(v).replace(",","."));return v>=7?[T,L]:v>=6?["#fff",L]:[K,"#fff"]};
function oyuncu(x,y,s,p,rakip,ornek){const id="y"+(sira++),no=rakip?"#fff":"#0b1b4d";let o=`<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="74" rx="52" ry="9" fill="#000" opacity=".35"/><path d="M-22-22 L-58-4 L-46 26 L-34 20 L-34 70 L34 70 L34 20 L46 26 L58-4 L22-22 Q0-6 -22-22Z" fill="${rakip?"#c4202f":"#fff"}" stroke="${L}" stroke-width="3"/><path d="M-58-4 L-46 26 L-39 22.500 L-51 -7.500Z M58-4 L46 26 L39 22.500 L51 -7.500Z" fill="${rakip?"#8e1421":"#2a2f8f"}"/>`+t(0,48,40,p.no||"",{a:"middle",c:no});
 if(p.puan){const [bg,f]=ton(p.puan),yol="M-58-38 Q0-72 58-38";o+=`<path d="${yol}" fill="none" stroke="${L}" stroke-width="60" stroke-linecap="round"/><path d="${yol}" fill="none" stroke="${bg}" stroke-width="52" stroke-linecap="round"/><path id="${id}" d="M-84-10 Q0-59 84-10" fill="none"/><text font-family="${F}" font-weight="900" font-size="52" fill="${f}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${kac(p.puan)}</textPath></text>`}
 return o+t(0,100,26,buyuk(p.ad),{a:"middle",max:205,x:` stroke="${L}" stroke-width="6" paint-order="stroke"`})+"</g>"}
function saha(x,y,w,h,tip){const ya=tip==="yatay";let o=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="url(#z)"/>`;for(let i=0;i<10;i+=2)o+=ya?`<rect x="${x+w/10*i}" y="${y}" width="${w/10}" height="${h}" fill="#fff" opacity=".045"/>`:`<rect x="${x}" y="${y+h/10*i}" width="${w}" height="${h/10}" fill="#fff" opacity=".045"/>`;
 let l=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>`;
 if(ya)l+=`<path d="M${x+w/2} ${y}V${y+h}"/><circle cx="${x+w/2}" cy="${y+h/2}" r="120"/><rect x="${x}" y="${y+h*.22}" width="${w*.13}" height="${h*.56}"/><rect x="${x+w*.87}" y="${y+h*.22}" width="${w*.13}" height="${h*.56}"/>`;
 else if(tip==="kare")l+=`<path d="M${x+w/2-150} ${y} A150 150 0 0 0 ${x+w/2+150} ${y}"/><rect x="${x+w*.22}" y="${y+h*.83}" width="${w*.56}" height="${h*.17}"/>`;
 else l+=`<path d="M${x} ${y+h/2}H${x+w}"/><circle cx="${x+w/2}" cy="${y+h/2}" r="120"/><rect x="${x+w*.22}" y="${y}" width="${w*.56}" height="${h*.11}"/><rect x="${x+w*.22}" y="${y+h*.89}" width="${w*.56}" height="${h*.11}"/>`;
 return o+`<g fill="none" stroke="${T}" stroke-width="4" opacity=".55">${l}</g>`}
function kadro(d,b,taraf){const ust=m=>[...d.biz,...d.rakip].some(p=>p.puan)?m+", RB puanı":m;
 if(b==="dikey"){const x=20,y=132,w=1040,h=1768;return [1080,1920,bas(1080,ust("İki takım"),d)+saha(x,y,w,h,b)+d.rakip.map((p,i)=>oyuncu(x+105+(1-YER[i][1])*(w-210),y+92+YER[i][0]*175,.88,p,1,d.ornek)).join("")+d.biz.map((p,i)=>oyuncu(x+105+YER[i][1]*(w-210),y+h-98-YER[i][0]*175,.88,p,0,d.ornek)).join("")]}
 if(b==="yatay"){const x=20,y=132,w=1880,h=928,Y=c=>y+118+c*(h-236);return [1920,1080,bas(1920,ust("İki takım"),d)+saha(x,y,w,h,b)+d.biz.map((p,i)=>oyuncu(x+92+YER[i][0]*189,Y(YER[i][1]),.86,p,0,d.ornek)).join("")+d.rakip.map((p,i)=>oyuncu(x+w-92-YER[i][0]*189,Y(1-YER[i][1]),.86,p,1,d.ornek)).join("")]}
 const x=20,y=132,w=1040,h=928,r=taraf==="rakip";return [1080,1080,bas(1080,ust(r?d.rakipAd:d.bizAd),d)+saha(x,y,w,h,"kare")+(r?d.rakip:d.biz).map((p,i)=>oyuncu(x+105+YER[i][1]*(w-210),y+h-106-YER[i][0]*183,.93,p,r,d.ornek)).join("")]}
// RB puanı: "REAL BROS 7 - Oyuncu puanı (taslak)" belgesindeki tablo. İsim hesaba girmez, sadece mevki, süre ve sayım.
// sıra: gol, asist, şut, kilit pas, pas yüzdesi (10 puan fark), ikili kazanılan/kaybedilen, top kaybı, normal pas yüzdesi
const ROLLER={orta:[1,.9,.05,.18,.35,.07,.045,80],kanat:[.95,.85,.08,.16,.25,.06,.04,75],forvet:[.85,.75,.08,.12,.2,.05,.04,70],savunma:[1.2,1,.04,.15,.4,.12,.08,85]};
const MEVKI=[null,"savunma","savunma","savunma","savunma","orta","orta","kanat","orta","kanat","forvet"];
function oner(d,i){const k=ROLLER[MEVKI[i]],dk=+(d.biz[i].dk||90),e=d.olay.filter(a=>a.o===i);if(!k||!e.length||dk<15)return "";
 const r=say(e),o=90/Math.max(45,dk),yuz=r.pasT?100*r.pas/r.pasT:k[7];
 let v=r.gol*k[0]+r.asist*k[1]+o*((r.sutT-r.gol)*k[2]+r.gpf*k[3]+(r.iki+r.hava-(r.ikiT-r.iki)-(r.havaT-r.hava))*k[5]-r.kay*k[6])+(yuz-k[7])/10*k[4]-r.sari*.25-r.kir*1.2;
 if(dk<60)v*=dk/60;return Math.max(0,Math.min(10,6+v)).toFixed(1).replace(".",",")}
const ES={isi:"dosya",dosya:"isi",yari:"isi",etki:"isi"}; // dikey ve yatayda yanına gelen sayfa
function ciz(d,b){sira=0;let W=1080,H=1080,ic;const e=d.ekran;
 if(e==="kadro"||e==="rakip")[W,H,ic]=kadro(d,b,e);
 else{ic=(S[e]||S.logo)(d);if(b!=="kare"&&ES[e]&&S[e]){const y=b==="yatay";ic+=`<g transform="translate(${y?1080:0},${y?0:1080})">${S[ES[e]](d)}</g>`;if(y)W=2160;else H=2160}}
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">${defs}<rect width="${W}" height="${H}" fill="${L}"/>${ic}</svg>`}
// ---- veri ----
const ROL=["Kaleci","Sol bek","Stoper","Stoper","Sağ bek","Orta saha","Orta saha","Sol kanat","On numara","Sağ kanat","Forvet"],NO=[1,3,4,5,2,6,8,11,10,7,9];
const bos=()=>({ornek:false,ekran:"logo",sec:8,yari:1,ters:false,top:0,bizAd:"Real Madrid",rakipAd:"Rakip",not:"",biz:ROL.map((a,i)=>({ad:a,no:NO[i]})),rakip:ROL.map((a,i)=>({ad:a,no:NO[i]})),olay:[]});
function ornek(){const d=bos();d.ornek=true;d.ekran="kadro";d.top=58;d.bizAd="Bizim takım";d.not="Sonuç: takıma katkısı artıda";
 ["6,8","6,4","7,1","5,6","7,0","6,9","7,3","5,8","7,6","8,4","6,2"].forEach((p,i)=>d.biz[i].puan=p);["7,2","6,1","6,6","5,9","6,3","6,7","6,0","7,4","6,5","5,7","6,8"].forEach((p,i)=>d.rakip[i].puan=p);
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,n=()=>(r()+r()+r()-1.5)/1.5;
 [["pas",39],["uzun",4],["gpf",3],["pasx",4],["uzunx",1],["sut",2],["sutx",1],["cal",4],["calx",2],["one",7],["kaz",5],["iki",7],["ikix",4],["hava",1],["havax",1],["faul",3],["teh",2],["atak",5],["kst",1],["adam",1]].forEach(([e,a])=>{for(let i=0;i<a;i++){const m=[[.6,.45],[.76,.68],[.72,.5]][Math.floor(r()*3)],k=v=>Math.max(.03,Math.min(.97,v));d.olay.push({o:8,e,h:i%2?2:1,x:k(m[0]+n()*.28),y:k(m[1]+n()*.3)})}});d.biz[8].puan=oner(d,8);return d}
g.RB={EYLEM,oner,say,ciz,bos,ornek,ANAHTAR:"rb-analiz-1"};
})(typeof window!=="undefined"?window:globalThis);
