import re,sys,urllib.request
sys.stdout.reconfigure(encoding='utf-8')
UA={"User-Agent":"Mozilla/5.0"}
for slug in sys.argv[1:]:
    u=f"https://interfaceingame.com/games/{slug}/"
    try:
        h=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read().decode('utf-8','ignore')
    except Exception as e:
        print(slug,"FOUT",e); continue
    imgs=sorted(set(re.findall(r'https://interfaceingame\.com/wp-content/uploads/[^"\'\s)]+?\.(?:jpg|png|webp)',h)))
    full=[i for i in imgs if not re.search(r'-\d+x\d+\.',i)]
    print(slug,len(full))
    for i in full[:40]: print("  ",i)
