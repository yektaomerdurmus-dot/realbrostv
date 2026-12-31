# Haber kapağı üretir: Türkçe k_<id>.jpg yoksa onu, çevirisi olan haberler için de img/<dil>/k_<id>.jpg. Var olanı değiştirmez.
# Çalıştır: python3 araclar/kapak.py  (playwright gerekir)
import json,subprocess,os,html
from playwright.sync_api import sync_playwright
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
v=json.loads(subprocess.check_output(["node","-e","global.window={};require('./haberler.js');require('./arsiv.js');const {UI}=require('./diller/arayuz.js');console.log(JSON.stringify({H:[...window.HABERLER,...window.ARSIV],C:require('./diller/haberler.js'),UI}))"],cwd=K,text=True))
# Yabancı isimler Türkçe büyük harfte noktalı İ almasın (REAL MADRID, VINÍCIUS).
import re
YAB=re.compile(r"(?<!\w)(?:Madridista|Madrid|LaLiga|Vin[ií]cius|Vini|Thiago|Pitarch|Olise|Diomande|Militão|City|Philadelphia|Mourinho|Bellingham|Cristiano|Miguel|Racing|Riazor|Endrick|Gabriel|United|Athletic|Minera|Deportivo|Radio|Guardian|Woltemade|Kolo Muani|Lamine|Premier|Levante|Emirates|Sociedad|Bernabéu|Olimpico|Mario|Raphinha|Courtois|Hierro|Transfermarkt|Defensa Central|Goal|All-Star)(?!\w)")
def ad_(s): return YAB.sub(lambda m:f'<span lang=es>{m[0]}</span>',s)
def sayfa(d,kat,kay,bas):
    s=78 if len(bas)<62 else 66 if len(bas)<82 else 56
    if d in("ar","ru"): s-=8
    ar=d=="ar"
    return f"""<html lang={d} dir={'rtl' if ar else 'ltr'}><meta charset=utf-8><style>
@font-face{{font-family:CairoAr;font-weight:700;src:url(http://k/yazitipi/cairo-arabic-700-normal.woff2);unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF}}
@font-face{{font-family:Kir;font-weight:800;src:url(http://k/yazitipi/roboto-condensed-cyrillic-800-normal.woff2);unicode-range:U+0400-045F,U+2116}}
*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:675px;position:relative;overflow:hidden;color:#fff;background:linear-gradient(170deg,#070D2E,#0E2152);font-family:Poppins,CairoAr,sans-serif;font-weight:700}}
.b{{position:absolute;inset:0;background:linear-gradient(170deg,#0A2B49,#103A6B);clip-path:polygon(63% 0,100% 0,100% 100%,47% 100%)}}
.rb{{position:absolute;right:-60px;top:-95px;font:400 640px/1.2 Anton;color:#fff;opacity:.05;direction:ltr}}
.u{{position:absolute;top:60px;inset-inline:60px;display:flex;gap:22px;align-items:center;font-size:21px;color:#BFE6F2}}.u b{{background:{'#14A6B8' if kat=='REAL MADRID' else '#E30A17'};color:#fff;font-size:25px;padding:6px 18px;border-radius:8px}}
.a{{position:absolute;inset-inline-start:60px;bottom:105px;width:780px;font:400 {s}px/{1.45 if ar else 1.17} Anton,CairoAr,Kir;font-weight:{700 if ar else 800 if d=='ru' else 400};text-transform:uppercase;text-wrap:balance}}
.f{{position:absolute;inset-inline-start:60px;bottom:47px;display:flex;gap:20px;align-items:center;color:#D4AF37;font-size:21px}}.f:before{{content:"";width:120px;height:6px;background:#E30A17}}
img{{position:absolute;inset-inline-end:68px;top:180px;height:300px}}</style><div class=b></div><div class=rb>RB</div>
<div class=u><b>{html.escape(kat)}</b><span>{html.escape(kay)}</span></div><div class=a>{ad_(html.escape(bas)) if d=='tr' else html.escape(bas)}</div><div class=f><span>REAL BROS JOURNAL</span></div><img src="http://k/img/realbros-logo-320.png">"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={"width":1200,"height":675})
    g.route("http://k/**",lambda r:r.fulfill(path=K+r.request.url[8:],headers={"Access-Control-Allow-Origin":"*"}))
    for h in v["H"]:
        i=h["id"];ad=(h.get("kaynak")or{}).get("ad","Real Bros")
        for d in ["tr"]+list(v["C"].get(i,{})):
            f=f"{K}/img/{'' if d=='tr' else d+'/'}k_{i}.jpg"
            if os.path.exists(f) or (d=="tr" and (h.get("gorsel") or h.get("video"))): continue
            os.makedirs(os.path.dirname(f),exist_ok=True)
            et="Kaynak" if d=="tr" else v["UI"][d]["kaynak"]
            g.set_content(sayfa(d,h["kategori"],f"KAYNAK: {ad}" if d=="tr" else f"{et}: {ad}",h["baslik"] if d=="tr" else v["C"][i][d][0]));g.wait_for_timeout(250)
            print(d,i[:30],g.evaluate("Math.round(document.querySelector('.a').getBoundingClientRect().top)"));g.screenshot(path=f,type="jpeg",quality=86)
