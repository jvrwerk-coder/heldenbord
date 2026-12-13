import re,sys,os,time,urllib.request
UA={"User-Agent":"Mozilla/5.0"}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read()
for slug in sys.argv[1:]:
    h=get(f"https://interfaceingame.com/games/{slug}/").decode('utf-8','ignore')
    th=sorted(set(re.findall(rf'https://interfaceingame\.com/wp-content/uploads/{slug}/[^"\'\s]+?-500x281\.(?:jpg|png)',h)))
    os.makedirs(f"run/iig/{slug}",exist_ok=True)
    for t in th:
        u=t.replace("-500x281","")
        p=f"run/iig/{slug}/"+u.rsplit("/",1)[1]
        if os.path.exists(p): continue
        try: open(p,"wb").write(get(u))
        except Exception as e: print("mislukt",u,e)
        time.sleep(0.3)
    print(slug,len(th))
