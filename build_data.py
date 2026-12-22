# Generates data/products.json with real image sizes. Run: python3 scripts/build_data.py
import json
from PIL import Image
def dim(n):
    w,h=Image.open(f"img/{n}.jpg").size; return w,h
P=[
("AU-101","Laurel Diamond Suite","crystal",["necklace","bridal"],"Diamond Edit","18K","Gold + diamonds","Necklace, earrings and bracelet","~38 g","Marquise and pear-cut diamond look, set in 18K gold.","studio"),
("AU-102","Heritage Filigree Rani Set","gold1",["necklace","bridal"],"Heritage Gold","22K","Gold","Necklace and earrings","~58 g","Hand-finished filigree with a tasselled drop. A classic bridal gold set.","studio"),
("AU-103","Emerald Halo Suite","emerald",["necklace","rings","bridal"],"Diamond Edit","18K","Gold + diamonds + emerald","Necklace, earrings and ring","~44 g","Emerald centre stone with a diamond halo, shown with matching ring and earrings.","studio"),
("AU-104","Kamal Lotus Necklace","lotus",["necklace","kundan","temple"],"Heritage Gold","22K","Gold","Necklace and earrings","~32 g","Lotus motifs in ruby-red stones with seed pearl drops.","studio"),
("AU-105","Maharani Antique Choker","choker",["choker","temple","bridal"],"Heritage Gold","22K","Gold","Choker with pendant drop","~96 g","Antique-finish wide choker with engraved detail and a pendant drop.","studio"),
("AU-106","Sapphire Teardrop Suite","sapphire",["necklace"],"Diamond Edit","18K","Gold + diamonds + sapphire","Necklace and earrings","~36 g","Blue sapphire teardrop pendant on a leaf-link diamond necklace.","studio"),
("AU-107","Gaja Lakshmi Temple Set","temple",["temple","necklace"],"Temple & Kundan","22K","Gold","Necklace and earrings","~64 g","Temple-style set with elephant motifs, ruby and emerald colours and rice pearls.","studio"),
("AU-108","Phool Gold Necklace","gold2",["necklace","daily-wear"],"Heritage Gold","22K","Gold","Necklace and earrings","~28 g","Floral gold necklace with small drops, easy to wear for festive days.","studio"),
("AU-109","Patti Leaf Necklace Set","gold3",["necklace","daily-wear"],"Everyday Edit","22K","Gold","Necklace and earrings","~22 g","Light leaf and flower motifs. A gold set for regular occasions.","studio"),
("AU-110","Rose Blush Diamond Necklace","rosegold",["necklace","bridal"],"Diamond Edit","18K","Rose gold + diamonds","Necklace","~26 g","Blush and white diamond look in rose gold, with a pink teardrop centre.","studio"),
("AU-111","Peacock Teal Bridal Set","teal",["bridal","kundan","bangles","rings"],"Bridal Edit","22K","Gold","Necklace, tikka, earrings, bangles and ring","~72 g","Teal meenakari with kundan and pearls. Shown with matching bangles and ring.","studio"),
("AU-112","Blush Kundan Bridal Set","pinkkundan",["bridal","kundan","bangles"],"Bridal Edit","22K","Gold","Necklace, tikka, jhumkas and bangles","~68 g","Polki-style kundan with pink drops and pearls, with matching bangles.","studio"),
("AU-113","Petal Everyday Pendant Set","minimal",["daily-wear","necklace"],"Everyday Edit","18K","Gold + diamonds","Pendant chain and earrings","~8.5 g","Small petal pendant with diamond accents. Light enough for daily wear.","studio"),
("AU-114","Bridal Wreath Suite","aurora",["bridal","necklace","rings"],"Bridal Edit","18K","Gold + diamonds","Necklace, earrings, bracelet and ring","~62 g","Wreath-style diamond-look suite with bracelet and ring.","studio"),
("AU-115","Ruby Drop Diamond Necklace","model1",["necklace","bridal"],"Diamond Edit","18K","Gold + diamonds + ruby","Necklace and earrings","~34 g","Diamond necklace with ruby-red drops, shown on a model.","model"),
("AU-116","Rani Kundan Set with Bangles","model2",["kundan","bridal","bangles","necklace"],"Bridal Edit","22K","Gold","Necklace, tikka, jhumkas and bangles","~70 g","Kundan necklace with green and white stones, tikka, jhumkas and gold bangles, shown on a model.","model"),
]
CATS=[("bridal","Bridal"),("kundan","Kundan"),("temple","Temple"),("choker","Choker"),("necklace","Necklace"),("rings","Rings"),("bangles","Bangles"),("daily-wear","Daily wear")]
out={"version":1,"note":"Sample visuals for a fictional demo. Weights are indicative. Add up to 40 items; every image needs img/<name>.jpg (736px wide) and img/sm/<name>.jpg (480px wide).",
"categories":[{"id":i,"label":l} for i,l in CATS],
"karats":["24K","22K","18K","Silver"],
"items":[]}
for sku,name,img,cats,coll,kt,metal,inc,wt,desc,view in P:
    w,h=dim(img)
    out["items"].append({"sku":sku,"name":name,"categories":cats,"collection":coll,"karat":kt,"metal":metal,"includes":inc,"approxWeight":wt,
    "description":desc,"alt":f"{name}: {inc.lower()}, {kt} {metal.lower()} (sample visual)",
    "images":{view:{"src":img,"w":w,"h":h}}})
json.dump(out,open("data/products.json","w"),indent=1,ensure_ascii=False)
print(len(out["items"]),"items")
