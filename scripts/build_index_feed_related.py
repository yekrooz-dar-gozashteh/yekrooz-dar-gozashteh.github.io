#!/usr/bin/env python3
"""Build search-index.json, related.json, feed.xml from a local checkout of the site.
Usage: build_index_feed_related.py <site_root> <out_dir>
Reads HTML as text only; strips base64 data URIs before parsing; per-file size cap."""
import json, math, os, re, sys, html, collections, datetime
from html.parser import HTMLParser
from xml.sax.saxutils import escape as xesc

SITE="https://yekrooz-dar-gozashteh.github.io/"
REPORT_RE=re.compile(r'^(paleo-intro|paleo-ep\d+|mesolithic-ep\d+|neolithic-ep\d+|copper-ep\d+|bronze-ep\d+|bronze-special|hatshepsut|three-kings)$')
SEASON=[("paleo","پارینه‌سنگی"),("mesolithic","میان‌سنگی"),("neolithic","نوسنگی"),("copper","مس"),("bronze","برنز"),("hatshepsut","برنز"),("three-kings","برنز")]
ORDER={"paleo-intro":0}
def sortkey(slug):
    base={"paleo":0,"mesolithic":100,"neolithic":200,"copper":300,"bronze":400,"hatshepsut":415,"three-kings":414}
    for k,v in base.items():
        if slug.startswith(k):
            m=re.search(r'ep(\d+)',slug); return v+(int(m.group(1)) if m else (0 if 'intro' in slug else 50 if 'special' in slug else 0))
    return 999
def season(slug):
    for k,v in SEASON:
        if slug.startswith(k): return v
    return ""
# --- Persian normalization (must mirror features.js normalizeFa) ---
DIAC=re.compile(r'[\u064b-\u0652\u0670\u0640]')
def normalize(s):
    s=s.replace('\u064a','\u06cc').replace('\u0649','\u06cc').replace('\u0643','\u06a9')  # ي ى->ی ك->ک
    s=s.replace('\u0629','\u0647').replace('\u0624','\u0648').replace('\u0625','\u0627').replace('\u0623','\u0627').replace('\u0671','\u0627')
    s=DIAC.sub('',s)
    s=s.replace('\u200c',' ').replace('\u200d','')  # ZWNJ -> space so نیم‌فاصله == space
    for i in range(10):
        s=s.replace(chr(0x6F0+i),str(i)).replace(chr(0x660+i),str(i))  # ۰-۹ ٠-٩ -> 0-9
    s=s.replace('\u066b','.').replace('\u066c','')
    return re.sub(r'\s+',' ',s).strip().lower()

class Text(HTMLParser):
    SKIP={'script','style','noscript','svg','nav','header','footer','form','button','select'}
    def __init__(self):
        super().__init__(convert_charrefs=True); self.parts=[]; self.skip=0; self.headings=[]; self._h=None
    def handle_starttag(self,t,a):
        if t in self.SKIP: self.skip+=1
        if t in ('h1','h2','h3') and not self.skip: self._h=[]
        if t in ('p','li','h1','h2','h3','h4','tr','div','section','article','blockquote','figcaption') and not self.skip: self.parts.append('\n')
    def handle_endtag(self,t):
        if t in self.SKIP and self.skip: self.skip-=1
        if t in ('h1','h2','h3') and self._h is not None:
            txt=' '.join(''.join(self._h).split())
            if txt: self.headings.append(txt)
            self._h=None
    def handle_data(self,d):
        if self.skip: return
        self.parts.append(d)
        if self._h is not None: self._h.append(d)

def main():
    root,out=sys.argv[1],sys.argv[2]
    slugs=sorted([d for d in os.listdir(root) if REPORT_RE.match(d) and os.path.isfile(os.path.join(root,d,'index.html'))],key=sortkey)
    docs=[]
    for slug in slugs:
        raw=open(os.path.join(root,slug,'index.html'),encoding='utf-8',errors='ignore').read()[:3_000_000]
        raw=re.sub(r'data:[^"\')\s]+','',raw)  # strip base64 before any parsing
        title=html.unescape(re.search(r'<title>(.*?)</title>',raw,re.S).group(1)).strip() if '<title>' in raw else slug
        desc_m=re.search(r'<meta[^>]+name="description"[^>]+content="([^"]*)"',raw) or re.search(r'<meta[^>]+content="([^"]*)"[^>]+name="description"',raw)
        desc=html.unescape(desc_m.group(1)).strip() if desc_m else ""
        img_m=re.search(r'<meta[^>]+property="og:image"[^>]+content="([^"]*)"',raw)
        p=Text(); p.feed(raw)
        text=re.sub(r'\n\s*\n+','\n',' '.join(''.join(p.parts).split()))
        # drop repeated site chrome lines
        for chrome in ['رفتن به محتوای اصلی','جست‌وجو در موزه ↑ ↓ انتخابEnter باز کردنEsc بستن','A Day in the Past EN موزه‌ی یه روز در گذشته صفحه‌ی اصلی ‹']:
            text=text.replace(chrome,' ')
        text=re.sub(r'\s+',' ',text).strip()
        h1=title.split('|')[0].strip()  # display title; first in-page heading is often generic ('آغاز داستان')
        docs.append({"slug":slug,"url":slug+"/","title":title,"heading":h1,"season":season(slug),
                     "desc":desc,"image":img_m.group(1) if img_m else "","headings":p.headings[:40],
                     "text":text,"norm":normalize(h1+" "+title+" "+desc+" "+" ".join(p.headings)+" "+text)})
        print(slug,len(text),"chars",len(p.headings),"headings")
    assert len(docs)==45, f"expected 45 reports, got {len(docs)}"
    os.makedirs(out,exist_ok=True)
    slim=[{k:v for k,v in d.items() if k!='norm'} for d in docs]  # client normalizes once; halves size
    json.dump({"generated":datetime.date.today().isoformat(),"count":len(docs),"docs":slim},
              open(os.path.join(out,'search-index.json'),'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    # --- related: TF-IDF cosine on normalized tokens + same-season boost ---
    STOP=set(normalize("و در به از که این را با برای است می شود شد ها های آن یک تا بر نیز هم یا اگر اما چون پس پیش بین روی زیر هر چه کرد کنند دارد دارند بود باشد شده شود می‌شود نمی‌شود").split())
    toks=[]
    for d in docs:
        t=[w for w in re.findall(r'[^\s\W_]{3,}',d['norm'],flags=re.UNICODE) if w not in STOP and not w.isdigit()]
        toks.append(collections.Counter(t))
    df=collections.Counter()
    for c in toks:
        for w in c: df[w]+=1
    N=len(docs); vecs=[]
    for c in toks:
        v={w:(1+math.log(n))*math.log((N+1)/(df[w]+1)) for w,n in c.items() if df[w]>1}
        norm=math.sqrt(sum(x*x for x in v.values())) or 1
        vecs.append({w:x/norm for w,x in v.items()})
    related={}
    for i,d in enumerate(docs):
        scored=[]
        for j,e in enumerate(docs):
            if i==j: continue
            small,big=(vecs[i],vecs[j]) if len(vecs[i])<len(vecs[j]) else (vecs[j],vecs[i])
            cos=sum(x*big.get(w,0) for w,x in small.items())
            score=cos*(1.35 if d['season']==e['season'] else 1.0)
            scored.append((score,cos,j))
        scored.sort(reverse=True)
        related[d['slug']]=[{"slug":docs[j]['slug'],"url":docs[j]['url'],"title":docs[j]['heading'],
                             "season":docs[j]['season'],"score":round(s,4),"same_season":d['season']==docs[j]['season']}
                            for s,c,j in scored[:4]]
    json.dump(related,open(os.path.join(out,'related.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    # --- RSS feed.xml (real; pubDate from sitemap lastmod, honest label in channel) ---
    lastmod={}
    sm=os.path.join(root,'sitemap.xml')
    if os.path.exists(sm):
        for loc,lm in re.findall(r'<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>',open(sm,encoding='utf-8').read()):
            lastmod[loc]=lm
    items=[]
    for d in reversed(docs):  # newest season/episode first
        lm=lastmod.get(SITE+d['url'],'')
        pub=''
        if lm:
            dt=datetime.datetime.strptime(lm,'%Y-%m-%d').replace(tzinfo=datetime.timezone.utc)
            pub=f"\n      <pubDate>{dt.strftime('%a, %d %b %Y 00:00:00 +0000')}</pubDate>"
        items.append(f"""    <item>
      <title>{xesc(d['heading'])} — فصل {xesc(d['season'])}</title>
      <link>{SITE}{d['url']}</link>
      <guid isPermaLink="true">{SITE}{d['url']}</guid>{pub}
      <category>{xesc(d['season'])}</category>
      <description>{xesc(d['desc'] or d['text'][:280])}</description>
    </item>""")
    feed=f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>یه روز در گذشته — گزارش‌های تازه</title>
    <link>{SITE}</link>
    <atom:link href="{SITE}feed.xml" rel="self" type="application/rss+xml"/>
    <description>گزارش پژوهشی هر قسمت تازه‌ی «یه روز در گذشته»؛ تاریخ بشر به ترتیب زمان. تاریخ هر مورد، تاریخ آخرین به‌روزرسانی آن گزارش در سایت است.</description>
    <language>fa</language>
{chr(10).join(items)}
  </channel>
</rss>
"""
    open(os.path.join(out,'..','feed.xml'),'w',encoding='utf-8').write(feed)
    print("OK",len(docs),"docs; index bytes",os.path.getsize(os.path.join(out,'search-index.json')))
if __name__=='__main__': main()
