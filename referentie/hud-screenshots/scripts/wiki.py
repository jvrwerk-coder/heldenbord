import json,urllib.request,urllib.parse,sys
sys.stdout.reconfigure(encoding='utf-8')
UA={"User-Agent":"HUD-style-study/1.0 (personal use)"}
def get(u): return json.loads(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read())
for t in ["Might and Magic VII: For Blood and Honor","Diablo III","Diablo IV","Pillars of Eternity"]:
    q=get("https://en.wikipedia.org/w/api.php?action=query&format=json&prop=images&imlimit=50&titles="+urllib.parse.quote(t))
    for p in q["query"]["pages"].values():
        for im in p.get("images",[]):
            n=im["title"]
            if any(x in n.lower() for x in ["screenshot","gameplay","interface","combat","screen",".png",".jpg"]) and "logo" not in n.lower() and "cover" not in n.lower():
                info=get("https://en.wikipedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size&titles="+urllib.parse.quote(n))
                for pp in info["query"]["pages"].values():
                    ii=pp.get("imageinfo",[{}])[0]
                    print(t,"|",n,"|",ii.get("width"),"x",ii.get("height"),"|",ii.get("url"))
