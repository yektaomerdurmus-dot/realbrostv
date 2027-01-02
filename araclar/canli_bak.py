"""Kanalın canlı yayın ve son video durumunu okur, durum.json yazar. GitHub Actions çalıştırır, ücretsizdir."""
import json,re,sys,urllib.request,xml.etree.ElementTree as ET
KANAL="https://www.youtube.com/@REALBROS07"
def ac(u):
    r=urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36","Accept-Language":"tr","Cookie":"SOCS=CAI; CONSENT=YES+"})
    return urllib.request.urlopen(r,timeout=25).read().decode("utf-8","replace")
def oku(s,yer):
    m=re.search(re.escape(yer)+r"\s*(?=\{)",s)
    return json.JSONDecoder().raw_decode(s[m.end():])[0] if m else None
def canli(s):
    p=oku(s,"ytInitialPlayerResponse =") or {}
    v=p.get("videoDetails") or {}
    lb=((p.get("microformat") or {}).get("playerMicroformatRenderer") or {}).get("liveBroadcastDetails") or {}
    # Planlanmış ama başlamamış yayın sayılmaz.
    if v.get("videoId") and lb.get("isLiveNow"):
        return {"id":v["videoId"],"baslik":v.get("title",""),"basladi":lb.get("startTimestamp","")}
def son(kid):
    A={"a":"http://www.w3.org/2005/Atom","y":"http://www.youtube.com/xml/schemas/2015"}
    kok=ET.fromstring(ac("https://www.youtube.com/feeds/videos.xml?channel_id="+kid))
    for x in kok.findall("a:entry",A):
        l=x.find("a:link",A)
        if l is not None and "/shorts/" in l.get("href",""): d["shortlar"].append({"id":x.find("y:videoId",A).text,"baslik":x.find("a:title",A).text or ""})
    e=kok.find("a:entry",A)
    if e is None: return None
    b=e.find("a:title",A).text or ""; l=e.find("a:link",A)
    tur="short" if l is not None and "/shorts/" in l.get("href","") else "analiz" if "analiz" in b.lower() else "video"
    return {"id":e.find("y:videoId",A).text,"baslik":b,"tur":tur,"tarih":e.find("a:published",A).text}
s=ac(KANAL+"/live")
m=re.search(r'"(?:externalId|externalChannelId|channelId)":"(UC[\w-]{22})"',s)
if not m: sys.exit("YouTube sayfası okunamadı, durum değiştirilmedi")
d={"canli":canli(s),"video":None,"shortlar":[]}
try: d["video"]=son(m[1])
except Exception as h: print("Video listesi okunamadı:",h)
json.dump(d,open(sys.argv[1],"w",encoding="utf-8"),ensure_ascii=False,indent=1)
print(json.dumps(d,ensure_ascii=False))
