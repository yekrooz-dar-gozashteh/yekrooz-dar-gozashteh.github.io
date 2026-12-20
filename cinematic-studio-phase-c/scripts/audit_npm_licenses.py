#!/usr/bin/env python3
import json,urllib.request,urllib.parse,concurrent.futures,os
base=os.path.expanduser("~/workspace/cinematic-studio-phase-c")
lock=json.load(open(f"{base}/tools/node/package-lock.json"))
items=[]
for path,meta in lock["packages"].items():
    if not path: continue
    name=path.split("node_modules/")[-1]
    items.append((name,meta["version"],meta.get("integrity",""),meta.get("resolved","")))
items=sorted(set(items))
def fetch(item):
    name,ver,integ,res=item
    url=f"https://registry.npmjs.org/{urllib.parse.quote(name,safe='@')}/{ver}"
    try:
        with urllib.request.urlopen(url,timeout=30) as r:d=json.load(r)
        lic=d.get("license") or d.get("licenses") or "UNKNOWN"
        if isinstance(lic,dict):lic=lic.get("type","UNKNOWN")
        if isinstance(lic,list):lic=" OR ".join(x.get("type",str(x)) if isinstance(x,dict) else str(x) for x in lic)
    except Exception as e:lic=f"ERROR:{e}"
    return {"name":name,"version":ver,"license":lic,"integrity":integ,"resolved":res}
with concurrent.futures.ThreadPoolExecutor(16) as ex:rows=list(ex.map(fetch,items))
json.dump(rows,open(f"{base}/reports/npm-licenses.json","w"),indent=1)
from collections import Counter
print(Counter(r["license"] for r in rows))
print([r for r in rows if r["license"] in ("UNKNOWN",) or r["license"].startswith("ERROR")])
