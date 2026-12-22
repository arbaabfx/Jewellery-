import json,os,re,sys
from PIL import Image
p=json.load(open("data/products.json")); bad=0; used=set()
for it in p["items"]:
    for v,im in it["images"].items():
        n=im["src"]; used.add(n)
        for path in (f"img/{n}.jpg",f"img/sm/{n}.jpg"):
            if not os.path.exists(path): print("MISSING",it["sku"],path); bad+=1
        if os.path.exists(f"img/{n}.jpg"):
            w,h=Image.open(f"img/{n}.jpg").size
            if (w,h)!=(im["w"],im["h"]): print("DIM MISMATCH",n,(w,h),(im["w"],im["h"])); bad+=1
html=open("index.html").read(); css=open("styles.css").read()
for m in re.findall(r'img/(?:sm/)?([\w-]+)\.jpg',html): used.add(m)
for d in ("img","img/sm"):
    for f in os.listdir(d):
        if f.endswith(".jpg") and f[:-4] not in used: print("ORPHAN",d,f); bad+=1
skus=[i["sku"] for i in p["items"]]
if len(skus)!=len(set(skus)): print("DUPLICATE SKU"); bad+=1
print(len(skus),"items;","files OK" if not bad else f"{bad} problems")
sys.exit(bad>0)
