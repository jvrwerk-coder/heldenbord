import sys,os
from PIL import Image,ImageDraw,ImageFont
root=sys.argv[1]; out=sys.argv[2]; os.makedirs(out,exist_ok=True)
f=ImageFont.truetype("arial.ttf",40)
for g in sorted(os.listdir(root)):
    fs=sorted(os.listdir(os.path.join(root,g)))
    W,H,c=480,270,5; r=(len(fs)+c-1)//c
    s=Image.new("RGB",(W*c,H*r),"black"); d=ImageDraw.Draw(s)
    for i,fn in enumerate(fs):
        im=Image.open(os.path.join(root,g,fn)).convert("RGB"); im.thumbnail((W,H))
        x,y=(i%c)*W,(i//c)*H; s.paste(im,(x,y))
        d.rectangle([x,y,x+60,y+48],fill="red"); d.text((x+6,y+2),fn[-6:-4],fill="white",font=f)
    s.save(os.path.join(out,g+".jpg"),quality=80)
    print(g,len(fs))
