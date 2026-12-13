import json,sys,os,time,urllib.request,urllib.parse
sys.stdout.reconfigure(encoding='utf-8')
UA={"User-Agent":"Mozilla/5.0"}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read()
for zoek,naam in [("might and magic 7","mm7"),("pillars of eternity","pillars_of_eternity_gog")]:
    r=json.loads(get("https://embed.gog.com/games/ajax/filtered?mediaType=game&search="+urllib.parse.quote(zoek)))
    for p in r["products"][:5]: print(zoek,"->",p["id"],p["title"])
    pid=r["products"][0]["id"]
    d=json.loads(get(f"https://api.gog.com/products/{pid}?expand=screenshots"))
    shots=d.get("screenshots",[])
    os.makedirs(f"run/gog/{naam}",exist_ok=True)
    for i,s in enumerate(shots,1):
        u=s["formatter_template_url"].replace("{formatter}","ggvgl_2x") if "formatter_template_url" in s else None
        if not u: continue
        p=f"run/gog/{naam}/{naam}_{i:02d}.jpg"
        try: open(p,"wb").write(get(u))
        except Exception as e: print("mislukt",u,e)
        time.sleep(0.3)
    print(naam,len(shots),"beelden")
