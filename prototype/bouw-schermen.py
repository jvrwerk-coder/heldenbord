"""Bouwt prototype/schermen.html: alle schermen, menu's en HUD's van Heldenbord in de stijl Nevel.

Elk vel is 1280 x 800 (de tablet liggend), met eronder een strook uitleg over hoe je het bedient.
Stijl en techniek (mist, perkament, rafelranden) komen uit bouw-stijl.py; de grimoire komt uit
indeling.html, zodat er maar één bron per onderdeel is.

Gebruik:
  python bouw-schermen.py                 schrijft schermen.html naast dit script
  python bouw-schermen.py --delen MAP     schrijft ook MAP/deel1.html ... (6 vellen per deel, om te renderen)
"""
import importlib.util
import sys
from pathlib import Path

HIER = Path(__file__).parent
_sp = importlib.util.spec_from_file_location("stijl", HIER / "bouw-stijl.py")
stijl = importlib.util.module_from_spec(_sp)
_sp.loader.exec_module(stijl)

PERK = stijl._perk("0.035", 11, (0.36, 0.24, 0.12), 1.3, 0.45)
VEZEL = stijl._perk("0.6", 5, (0.30, 0.22, 0.12), 0.9, 0.35)
PERKBG = (f"{PERK} 0 0/300px 300px, {VEZEL} 0 0/300px 300px, "
          "radial-gradient(ellipse 120% 100% at 40% 35%, #d2bb8c 0%, #c4ab7c 45%, #a88d5c 100%)")

FONTS = "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400&display=swap"

CSS = """
*{box-sizing:border-box}
body{margin:0;background:#0b0b0c;font-family:'Alegreya Sans',Arial,sans-serif}
p{margin:0}
.blok{width:1280px;margin:0 0 24px}
.vel{position:relative;width:1280px;height:800px;overflow:hidden;color:#ebe6dc;
  background:linear-gradient(180deg,#151516 0%,#0f0f10 55%,#0a0a0b 100%)}
.uitleg{height:80px;padding:12px 28px;font-size:17px;color:#cbbfa8;background:#17150f;line-height:1.35;border-top:1px solid #3b3326}
.uitleg b{color:#e3c07a}
.uitleg .titel{font-family:Cinzel,serif;color:#ebe6dc;font-size:19px;margin-right:10px}
.disp{font-family:Cinzel,serif}
.abs{position:absolute}
.zacht{color:#4e3a24}
.dim{position:absolute;inset:0;background:rgba(4,4,5,.74)}

/* perkament: alles wat je aanraakt */
.pk{position:absolute;isolation:isolate;color:#24170c}
.pk::before{content:'';position:absolute;inset:-3px;z-index:-1;border-radius:4px;background:var(--vlek,linear-gradient(transparent,transparent)),PERKBG;
  box-shadow:inset 0 0 14px 2px rgba(70,35,10,.75),inset 0 0 40px rgba(90,55,20,.35);
  filter:url(#rafel) drop-shadow(0 10px 14px rgba(0,0,0,.7))}
.pk::after{content:'';position:absolute;inset:6px;z-index:-1;border:2px solid var(--rand,rgba(60,35,15,.5));border-radius:2px;filter:url(#rafel);opacity:.85}
.pk.r2::before{filter:url(#rafel2) drop-shadow(0 10px 14px rgba(0,0,0,.7))}
.pk.r2::after{filter:url(#rafel2)}
.pk.glad::before{filter:drop-shadow(0 6px 10px rgba(0,0,0,.6));border-radius:8px;box-shadow:inset 0 0 10px rgba(70,35,10,.6)}
.pk.glad::after{display:none}
.pk.rond::before{border-radius:50%}
.rood{--rand:#9a2e1c}.blauw{--rand:#24406b}.goud{--rand:#8a5a12}
.pk.goud::after{border-width:3px}
.pk.gloei::before{filter:url(#rafel) drop-shadow(0 0 12px rgba(255,200,90,.85)) drop-shadow(0 10px 14px rgba(0,0,0,.7))}
.pk.glad.gloei::before{filter:drop-shadow(0 0 10px rgba(255,200,90,.85)) drop-shadow(0 6px 10px rgba(0,0,0,.6))}
.pk.vaag{opacity:.55}
.leeg{position:absolute;border:2px dashed rgba(200,185,160,.45);border-radius:8px;color:#b8b1a5;display:flex;align-items:center;justify-content:center;text-align:center}
.leegvak{border:2px dashed rgba(60,35,15,.35);border-radius:6px;display:flex;align-items:center;justify-content:center;color:#6b5640;font-size:16px}

/* knoppen die geen kaart zijn */
.goudknop{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:40px;
  background:radial-gradient(ellipse at 50% 30%,#e8c67c 0%,#cfa95e 55%,#9c7632 100%);color:#1a1208;
  font-family:Cinzel,serif;font-weight:700;box-shadow:0 0 0 2px #6b4c18,0 10px 22px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,240,200,.5)}
.lijnknop{position:absolute;display:flex;align-items:center;justify-content:center;gap:8px;border:1.5px solid #8a8073;border-radius:28px;color:#ebe6dc;font-size:18px;background:rgba(10,10,11,.55)}

/* spelscherm */
.verteller{position:absolute;left:32px;top:28px;width:290px;font-size:20px;font-style:italic;color:#b8b1a5;line-height:1.35}
.mk{width:180px;height:262px;padding:12px 12px;text-align:center}
.mk .beeld{height:146px;border-radius:3px;background:rgba(70,40,15,.22);box-shadow:inset 0 0 12px rgba(50,25,5,.5);display:flex;align-items:center;justify-content:center;font-size:76px}
.mk .naam{font-family:Cinzel,serif;font-size:23px;margin-top:6px}
.harten{font-size:17px;color:#8a2a1a;letter-spacing:1px;white-space:nowrap}
.harten b{color:#24170c;margin-left:4px}
.harten .weg{opacity:.28}
.med{display:inline-block;padding:1px 8px;border-radius:14px;border:1.5px solid #24406b;color:#24406b;font-size:15px;margin:3px 2px 0;background:rgba(255,255,255,.12)}
.med.r{border-color:#9a2e1c;color:#7a2414}
.intentie{position:absolute;top:-17px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#8a2a1a;color:#fbeee2;font-size:17px;font-weight:700;padding:4px 12px;border-radius:16px;box-shadow:0 4px 10px rgba(0,0,0,.5);z-index:3}
.midden{position:absolute;left:24px;top:352px;width:1000px;height:64px;display:flex;align-items:center;gap:24px;padding:0 20px;border-top:1px solid #6d655a;border-bottom:1px solid #6d655a}
.ronde{font-family:Cinzel,serif;font-size:24px}
.goudtal{font-size:20px;color:#cfa95e;font-weight:700}
.volg{display:flex;gap:8px;align-items:center}
.volg i{font-style:normal;width:46px;height:46px;border-radius:50%;border:1.5px solid #6d655a;display:flex;align-items:center;justify-content:center;font-size:24px;background:#1a1a1b}
.volg i.nu{border:3px solid #cfa95e;width:54px;height:54px;font-size:28px;box-shadow:0 0 12px rgba(207,169,94,.5)}
.volg i.m{border-color:#9a2e1c}
.volg i.uit{opacity:.35}
.held{position:absolute;left:32px;top:446px;width:230px}
.portret{width:200px;height:250px;border-radius:100px 100px 14px 14px;border:3px solid #cfa95e;background:radial-gradient(ellipse at 50% 40%,#3a3326 0%,#1d1b17 80%);display:flex;align-items:center;justify-content:center;font-size:110px;box-shadow:0 0 24px rgba(207,169,94,.4)}
.hnaam{font-family:Cinzel,serif;font-size:26px;margin-top:8px}
.hnaam small{font-family:'Alegreya Sans';font-size:16px;color:#b8b1a5}
.held .harten b{color:#ebe6dc}
.held .harten{color:#d0574a}
.held .med{background:none;border-color:#7aa8dc;color:#9cc0ea}
.held .med.r{border-color:#e07a6c;color:#f0a093}
.kp{width:92px;height:104px;padding:8px 4px;text-align:center;font-size:16px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;line-height:1.2}
.kp .gez{font-size:40px;line-height:1.1}
.ak{width:142px;height:200px;padding:16px 10px;text-align:center;display:flex;flex-direction:column;align-items:center}
.ak .ico{font-size:44px;line-height:1.2;margin:8px 0 6px}
.ak .anaam{font-family:Cinzel,serif;font-size:20px}
.ak .atekst{font-size:17px;color:#4e3a24;margin-top:6px;line-height:1.25}
.zk{width:190px;height:60px;padding:0 16px;display:flex;align-items:center;justify-content:space-between;font-size:19px}
.zk b{color:#5c2a10}
.ik{width:56px;height:56px;display:flex;align-items:center;justify-content:center;font-size:26px}

/* boek (heldenboek, winkel) */
.leer{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,#3a2418 0%,#1e130d 75%)}
.blad{left:34px;top:26px;width:1090px;height:632px;padding:34px 44px}
.snede{position:absolute;left:1124px;top:30px;width:58px;height:624px;background:repeating-linear-gradient(90deg,#cdb483 0 3px,#a8915f 3px 4px);border-radius:0 6px 6px 0;box-shadow:inset -4px 0 8px rgba(60,35,10,.5)}
.tab{position:absolute;left:1132px;border-radius:0 6px 6px 0;width:62px;height:70px;display:flex;align-items:center;justify-content:center;font-size:30px}
.tab.open{left:1112px;width:80px;border-left-color:transparent;border-radius:0 6px 6px 0}
.onderbalk{position:absolute;left:14px;right:14px;top:686px;height:100px;border:1px solid #5a4632;border-radius:12px;background:linear-gradient(180deg,#24190f,#1a120b);padding:14px 26px}
.onderbalk .t{font-family:Cinzel,serif;font-size:28px;color:#f0c676}
.onderbalk .r{font-size:19px;color:#e9dcc4;margin-top:4px}
.onderbalk .hint{position:absolute;right:26px;top:58px;font-size:19px;font-style:italic;color:#b5a88f}
.kop{font-family:Cinzel,serif;font-size:30px}
.sub{font-size:17px;color:#4e3a24}
.inkt{height:14px;border-radius:7px;border:1.5px solid #4e3a24;overflow:hidden;background:rgba(60,35,15,.12)}
.inkt i{display:block;height:100%;background:linear-gradient(90deg,#6b4416,#8a5a12)}

.banner{position:absolute;left:0;right:0;height:120px;display:flex;align-items:center;justify-content:center;gap:24px;font-family:Cinzel,serif;font-size:44px}
.stempel{position:absolute;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#b8402c 0%,#8a2a1a 60%,#5e1a0f 100%);color:#f5d9c8;display:flex;align-items:center;justify-content:center;font-family:Cinzel,serif;font-size:22px;font-weight:700;transform:rotate(-14deg);box-shadow:0 6px 14px rgba(0,0,0,.6),inset 0 0 0 6px rgba(0,0,0,.15)}
.zwevend{position:absolute;font-family:Cinzel,serif;font-weight:700;font-size:46px;color:#ff8a70;text-shadow:0 2px 0 #3a0c05,0 0 14px rgba(255,90,60,.6)}
.chip{display:inline-flex;align-items:center;gap:6px;padding:6px 16px;border-radius:20px;font-size:18px;border:1.5px solid #6d655a;color:#d8d0c2;margin-right:8px}
.chip.aan{border-color:#cfa95e;color:#f0c676;background:rgba(207,169,94,.12)}
.pm{display:inline-flex;align-items:center;gap:14px;font-size:30px;font-family:Cinzel,serif}
.pm span{width:52px;height:52px;border-radius:50%;border:2px solid #4e3a24;display:inline-flex;align-items:center;justify-content:center;font-family:'Alegreya Sans';font-size:30px;color:#4e3a24}
""".replace("PERKBG", PERKBG)

CSS += """
/* omlijsting: alles wat geen kaart is (panelen, menu's, knoppen, het heldenboek) */
.lijst{position:absolute;color:#ebe6dc;background:linear-gradient(180deg,rgba(30,27,24,.95),rgba(15,14,13,.95));border:1.5px solid #8a7458;border-radius:6px;
  box-shadow:0 12px 30px rgba(0,0,0,.65),inset 0 0 0 4px rgba(10,10,11,.85),inset 0 0 0 5px rgba(207,169,94,.3)}
.lijst::after{content:'';position:absolute;inset:-6px;pointer-events:none;background:
  radial-gradient(circle,#e3c07a 0 2.5px,#6b4c18 3.5px,transparent 4.5px) 0 0/12px 12px no-repeat,
  radial-gradient(circle,#e3c07a 0 2.5px,#6b4c18 3.5px,transparent 4.5px) 100% 0/12px 12px no-repeat,
  radial-gradient(circle,#e3c07a 0 2.5px,#6b4c18 3.5px,transparent 4.5px) 0 100%/12px 12px no-repeat,
  radial-gradient(circle,#e3c07a 0 2.5px,#6b4c18 3.5px,transparent 4.5px) 100% 100%/12px 12px no-repeat}

/* ---- slijtage: zes sjablonen, vast per kaart gekozen (hash van de naam), zodat geen twee kaarten gelijk ogen ---- */
.pk.r3::before{filter:url(#rafel3) drop-shadow(0 10px 14px rgba(0,0,0,.7))}
.pk.r3::after{filter:url(#rafel3)}
.pk.sl2{--vlek:radial-gradient(circle at 72% 30%,transparent 0 24px,rgba(95,55,18,.38) 26px 29px,transparent 31px)}
.pk.sl3{--vlek:linear-gradient(0deg,rgba(45,18,2,.6),rgba(45,18,2,.15) 14%,transparent 24%)}
.pk.sl4::before,.pk.sl4::after{clip-path:polygon(-30px -30px,calc(100% - 34px) -30px,calc(100% - 34px) 0,100% 30px,calc(100% + 30px) 30px,calc(100% + 30px) calc(100% + 40px),-30px calc(100% + 40px))}
.pk.sl5{--vlek:radial-gradient(circle at 20% 80%,rgba(140,25,15,.9) 0 7px,rgba(140,25,15,.35) 9px,transparent 12px),radial-gradient(circle at 25% 75%,rgba(140,25,15,.7) 0 3px,transparent 4px)}
.pk.sl6{--vlek:radial-gradient(ellipse 20px 13px at 80% 84%,rgba(20,12,5,.7),transparent 75%),radial-gradient(circle at 73% 90%,rgba(20,12,5,.6) 0 3px,transparent 4px),radial-gradient(circle at 88% 77%,rgba(20,12,5,.5) 0 2px,transparent 3px)}
/* ---- kaartsoorten: zelfde kaart, eigen versiering in inkt ---- */
.k-monster::after{background:
  linear-gradient(118deg,transparent 46%,rgba(122,36,20,.55) 47% 50%,transparent 51%) right 8px top 10px/40px 34px no-repeat,
  linear-gradient(118deg,transparent 46%,rgba(122,36,20,.55) 47% 50%,transparent 51%) right 16px top 6px/40px 34px no-repeat,
  linear-gradient(118deg,transparent 46%,rgba(122,36,20,.55) 47% 50%,transparent 51%) right 0 top 14px/40px 34px no-repeat}
.k-spreuk::after{border-style:double!important;border-width:4px!important;content:'ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ';font-family:'Segoe UI Historic',serif;font-size:12px;letter-spacing:3px;color:rgba(36,64,107,.75);display:flex;justify-content:center;padding-top:1px}
.k-talent::after{border:3px double #8a5a12!important;background:
  radial-gradient(circle,#8a5a12 0 3px,transparent 4px) 0 0/14px 14px no-repeat,radial-gradient(circle,#8a5a12 0 3px,transparent 4px) 100% 0/14px 14px no-repeat,
  radial-gradient(circle,#8a5a12 0 3px,transparent 4px) 0 100%/14px 14px no-repeat,radial-gradient(circle,#8a5a12 0 3px,transparent 4px) 100% 100%/14px 14px no-repeat}
.k-voorwerp::after{border-width:1.5px!important;outline:1px solid rgba(60,35,15,.35);outline-offset:-6px}
.lijst.rond{border-radius:50%}.lijst.rond::after{display:none}
.lijst.kp::after,.lijst.zk::after,.lijst.tab::after{display:none}
.lijst.goud,.lijst.gloei{border-color:#cfa95e;box-shadow:0 12px 30px rgba(0,0,0,.65),0 0 16px rgba(207,169,94,.35),inset 0 0 0 4px rgba(10,10,11,.85),inset 0 0 0 5px rgba(207,169,94,.45)}
.lijst.rood{border-color:#b0402f;box-shadow:0 12px 30px rgba(0,0,0,.65),inset 0 0 0 4px rgba(10,10,11,.85),inset 0 0 0 5px rgba(176,64,47,.4)}
.lijst .sub,.lijst .zacht{color:#b8b1a5}
.lijst b{color:#f0c676}
.lijst .harten{color:#e07a6c}.lijst .harten b{color:#ebe6dc}
.lijst .med{border-color:#7aa8dc;color:#9cc0ea;background:none}
.lijst .pm span{border-color:#8a8073;color:#ebe6dc}
.lijst .inkt{border-color:#8a7458;background:rgba(255,255,255,.05)}.lijst .inkt i{background:linear-gradient(90deg,#8a5a12,#cfa95e)}
.lijst .leegvak{border-color:rgba(200,185,160,.35);color:#b8b1a5}
.pk b{color:inherit}
.pk .harten b{color:#24170c}
"""

RAFEL = stijl.RAFEL_SVG.replace("</svg>",
    "<filter id='rafel3' x='-5%' y='-5%' width='110%' height='110%'><feTurbulence type='fractalNoise' baseFrequency='0.06' numOctaves='2' seed='23'/>"
    "<feDisplacementMap in='SourceGraphic' scale='6' xChannelSelector='B' yChannelSelector='R'/></filter></svg>")


def oud(naam):
    """Slijtage en rafelrand van een kaart, vast per naam: elke kaart ziet er anders uit zonder eigen beeld."""
    h = sum((i + 1) * ord(c) for i, c in enumerate(naam))
    return f"sl{h % 6 + 1}" + ["", " r2", " r3"][(h // 6) % 3]


# ---------------------------------------------------------------- bouwstenen
def st(x, y, w=None, h=None, extra=""):
    s = f"left:{x}px;top:{y}px;"
    if w: s += f"width:{w}px;"
    if h: s += f"height:{h}px;"
    return s + extra


def mist():
    return '<div class="mist m1"></div><div class="mist m2"></div><div class="mistrand"></div>'


def harten(n, mx, getal=True):
    h = "♥" * n + f'<span class="weg">{"♥" * (mx - n)}</span>'
    return f'<p class="harten">{h}' + (f" <b>{n}</b>" if getal else "") + "</p>"


def monsterkaart(x, y, naam, beeld, n, mx, intentie=None, meds="", cls="", r2=False):
    i = f'<span class="intentie">{intentie}</span>' if intentie else ""
    return (f'<div class="pk mk rood k-monster {oud(naam)} {cls}" style="{st(x, y)}">{i}'
            f'<div class="beeld">{beeld}</div><p class="naam">{naam}</p>{harten(n, mx)}<p>{meds}</p></div>')


def actiekaart(x, y, naam, ico, tekst, cls="", rot=0, r2=False):
    soort = "k-spreuk" if "blauw" in cls else "k-actie"
    return (f'<div class="pk ak {soort} {oud(naam)} {cls}" style="{st(x, y)}transform:rotate({rot}deg)">'
            f'<span class="ico">{ico}</span><p class="anaam">{naam}</p><p class="atekst">{tekst}</p></div>')


def tafel(gekozen=None, monsters=None, volg_nu=0, hand=True):
    """Het spelscherm: de kaartentafel."""
    if monsters is None:
        monsters = (monsterkaart(360, 46, "Trol 1", "🧌", 8, 8, "⚔ 3 · naast", '<span class="med">❄ 1</span>')
                    + monsterkaart(576, 46, "IJsheks", "🧙‍♀️", 5, 5, "🏹 1 · 4 vakjes", "", r2=True))
    volg = ["🧙", "🦉", "🛡️", "🧌", "🧙‍♀️"]
    vi = "".join(f'<i class="{"nu" if i == volg_nu else ""}{" m" if i > 2 else ""}">{v}</i>' for i, v in enumerate(volg))
    kaarten = [("Aanvallen", "⚔️", "1 schade, naast je", "", -7, 14), ("Vuur", "🔥", "2 schade, 4 vakjes", "blauw", -2, 0),
               ("IJs", "❄️", "bevriest 2 rondes", "blauw", 3, 0), ("Genees", "🌿", "+2 hartjes", "blauw", 8, 14)]
    h = ""
    if hand:
        for i, (n, ico, t, c, rot, dy) in enumerate(kaarten):
            kies = n == gekozen
            cc = "goud gloei" if kies else c
            h += actiekaart(390 + i * 156, 500 + dy - (26 if kies else 0), n, ico, t, cc, rot, r2=i % 2 == 1)
    return f"""
{mist()}
<p class="verteller">“De trol snuift en stampt op je af…”</p>
<div class="lijst rond ik" style="{st(1110, 20)}" title="Logboek">📜</div>
<div class="lijst rond ik" style="{st(1188, 20)}" title="Spelleider">🎲</div>
{monsters}
<div class="leeg" style="{st(792, 46, 130, 262)}flex-direction:column;font-size:16px"><span style="font-size:52px;color:#cfa95e">+</span>📷 · kiezen</div>
<div class="midden"><span class="ronde">Ronde 3</span><span class="goudtal">● 20 goud</span><span class="volg">{vi}</span></div>
<div class="goudknop" style="{st(1040, 344, 216, 80)}font-size:25px">Beurt klaar</div>
<div class="held"><div class="portret">🧙</div><p class="hnaam">Tovenaar <small>niveau 2</small></p>
  <p class="harten">♥♥♥♥<span class="weg">♥</span> <b>4/5</b> <span class="med r">🔥 2</span><span class="med">+1 ⚔</span></p></div>
<div class="lijst kp" style="{st(252, 470)}"><span class="gez">🦉</span>Uil <b>2/2</b></div>
<div class="lijst kp" style="{st(252, 590)}"><span class="gez">🛡️</span>Strijder <b>7/7</b></div>
{h}
<div class="lijst zk" style="{st(1050, 470)}">🎒 Rugzak <b>5/8</b></div>
<div class="lijst zk" style="{st(1050, 542)}">📖 Grimoire <b></b></div>
<div class="lijst zk" style="{st(1050, 614)}">⭐ Groei <b>14/20</b></div>
"""


def boek(tabs, open_i, inhoud, titel, regel, hint):
    t = ""
    for i, ico in enumerate(tabs):
        y = 54 + i * 82
        t += f'<div class="lijst tab{" open goud" if i == open_i else ""}" style="top:{y}px">{ico}</div>'
    return f"""{mist()}
<div class="lijst blad">{inhoud}</div>{t}
<div class="onderbalk"><p class="t">{titel}</p><p class="r">{regel}</p><p class="hint">{hint}</p></div>"""


# ---------------------------------------------------------------- de vellen
VELLEN = []


def vel(titel, uitleg):
    def deco(f):
        VELLEN.append((titel, uitleg, f))
        return f
    return deco


@vel("Start", "Tik een avontuur om <b>verder te spelen</b>; je komt precies terug waar je was. Geen instellingen vooraf: helden, regels en tempo pas je tijdens het spel aan. <b>+ Nieuw avontuur</b> vraagt alleen een naam en wie er meedoet.")
def v_start():
    return f"""{mist()}
<p class="abs disp" style="{st(0, 70, 1280)}text-align:center;font-size:72px;color:#e3c07a;letter-spacing:6px;text-shadow:0 0 30px rgba(207,169,94,.35)">HELDENBORD</p>
<p class="abs" style="{st(0, 160, 1280)}text-align:center;font-size:22px;font-style:italic;color:#b8b1a5">Waar waren we gebleven?</p>
<div class="lijst goud" style="{st(170, 250, 420, 300)}padding:28px 30px">
  <p class="kop">Het IJsbos</p><p class="sub" style="margin-top:4px">ronde 3 · gisteren</p>
  <p style="font-size:46px;margin-top:22px">🧙 🦉 🛡️</p><p style="font-size:19px;margin-top:6px">Tovenaar, Uil en Strijder · niveau 2</p>
  <p style="font-size:19px;margin-top:22px;color:#f0c676">● 20 goud · 2 monsters op tafel</p></div>
<div class="lijst" style="{st(640, 250, 300, 300)}padding:28px 26px">
  <p class="kop" style="font-size:26px">De Trollenbrug</p><p class="sub" style="margin-top:4px">klaar · vorige week</p>
  <p style="font-size:40px;margin-top:26px">🧙 🛡️</p><p style="font-size:19px;margin-top:22px">Doel bereikt ✓</p></div>
<div class="leeg" style="{st(990, 250, 140, 300)}flex-direction:column;font-size:18px;color:#d8d0c2"><span style="font-size:56px;color:#cfa95e">+</span>Nieuw<br>avontuur</div>
<p class="abs" style="{st(0, 610, 1280)}text-align:center;font-size:19px;color:#8f877a;font-style:italic">tik een avontuur om verder te spelen</p>"""


@vel("Spelscherm", "<b>Tik een kaart</b> uit je hand, dan <b>tik het doelwit</b>. Twee keer tikken op een monster opent zijn kaart om aan te passen. De ronde knop <b>Beurt klaar</b> geeft de beurt door. Rechtsboven: 📜 logboek en 🎲 spelleider. De + achter de monsters zet een monster bij (foto of kiezen).")
def v_spel():
    return tafel()


@vel("Actie: doelwit", "IJs is gekozen (gloeit) en een gouden lijn wijst naar het doelwit. Bij een spreuk met bereik vraagt de app één keer: <b>staat hij binnen 4 vakjes?</b> De spelers kijken op tafel; ✓ gaat door naar de worp, ✗ breekt af. Tik ergens anders om terug te gaan.")
def v_doelwit():
    t = tafel(gekozen="IJs", monsters=monsterkaart(360, 46, "Trol 1", "🧌", 8, 8, "⚔ 3 · naast", "", "goud gloei")
              + monsterkaart(576, 46, "IJsheks", "🧙‍♀️", 5, 5, "🏹 1 · 4 vakjes", "", r2=True))
    return t + f"""
<svg class="abs" style="left:0;top:0" width="1280" height="800"><defs><marker id="pijl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#f0c676"/></marker></defs>
<path d="M 770 470 C 760 400, 520 380, 455 318" fill="none" stroke="#f0c676" stroke-width="5" stroke-dasharray="14 10" marker-end="url(#pijl)" style="filter:drop-shadow(0 0 6px rgba(240,198,118,.8))"/></svg>
<div class="lijst" style="{st(560, 214, 250, 96)}padding:12px 18px;text-align:center"><p style="font-size:19px">binnen <b>4 vakjes</b>?</p>
<p style="font-size:30px;margin-top:4px"><span style="color:#8fd08a">✓</span> &nbsp;&nbsp; <span style="color:#f08a7e">✗</span></p></div>"""


@vel("Actie: worp", "<b>Tik de dobbelsteen</b> en de app gooit, of <b>houd hem vast</b> en kies het getal dat je zelf met een echte d20 gooide. Raak of mis staat er in gewone woorden; schade en effect vliegen meteen naar de kaart. Na twee tellen verdwijnt de worp vanzelf.")
def v_worp():
    t = tafel(gekozen="IJs", monsters=monsterkaart(360, 46, "Trol 1", "🧌", 6, 8, "⚔ 3 · naast", '<span class="med">❄ 2</span>', "goud gloei")
              + monsterkaart(576, 46, "IJsheks", "🧙‍♀️", 5, 5, "🏹 1 · 4 vakjes", "", r2=True))
    d20 = """<svg width="150" height="150" viewBox="-50 -50 100 100"><polygon points="0,-46 40,-23 40,23 0,46 -40,23 -40,-23" fill="#c4ab7c" stroke="#24170c" stroke-width="2.5"/>
<polygon points="0,-24 21,13 -21,13" fill="none" stroke="#24170c" stroke-width="2"/><path d="M0,-46 L0,-24 M40,-23 L21,13 M40,23 L21,13 M0,46 L21,13 M0,46 L-21,13 M-40,23 L-21,13 M-40,-23 L-21,13 M-40,-23 L0,-24 M40,-23 L0,-24" stroke="#24170c" stroke-width="1.4" opacity=".7"/>
<text x="0" y="8" text-anchor="middle" font-family="Cinzel" font-weight="700" font-size="22" fill="#24170c">17</text></svg>"""
    return t + f"""<div class="zwevend" style="{st(470, 120)}">−2 ♥</div>
<div class="lijst goud" style="{st(800, 120, 380, 190)}padding:16px 20px;display:flex;gap:14px;align-items:center">{d20}
<div><p class="kop" style="color:#8fd08a">Raak!</p><p style="font-size:19px">17 + 2 kracht = 19</p><p class="sub">nodig: 13</p><p style="font-size:18px;margin-top:6px">2 schade · bevroren 2 rondes</p></div></div>"""


@vel("Beurtwissel", "Bij elke nieuwe beurt schuift kort een band over het scherm: <b>goud</b> voor een held, <b>rood</b> voor de monsters. Hij verdwijnt vanzelf na anderhalve seconde, of eerder met een tik. Draaien de spelers de tablet om, dan draait de band mee.")
def v_beurt():
    return tafel(volg_nu=1) + f"""<div class="dim" style="background:rgba(4,4,5,.55)"></div>
<div class="banner" style="top:340px;background:linear-gradient(90deg,transparent,rgba(30,22,8,.95) 20%,rgba(30,22,8,.95) 80%,transparent);border-top:2px solid #cfa95e;border-bottom:2px solid #cfa95e;color:#f0c676">
<span style="font-size:70px">🦉</span> Uil is aan de beurt</div>"""


@vel("Monsterbeurt", "De app vertelt wat het monster doet, in één kaart. De spelers verschuiven de figuur op tafel en <b>tikken wie hij kan raken</b>, of <b>Niemand</b>. Daarna gooit de app voor het monster en toont raak of mis, net als bij een held.")
def v_monsterbeurt():
    held = lambda x, g, n: f'<div class="lijst kp" style="{st(x, 522, 120, 120)}"><span class="gez" style="font-size:46px">{g}</span>{n}</div>'
    return tafel(volg_nu=3, hand=False) + f"""<div class="dim"></div>
<div class="banner" style="top:0;height:84px;background:linear-gradient(90deg,transparent,rgba(70,14,8,.95) 20%,rgba(70,14,8,.95) 80%,transparent);border-bottom:2px solid #b0402f;color:#f5c9bd;font-size:34px">Beurt van de monsters</div>
<div class="lijst rood" style="{st(330, 120, 620, 320)}padding:24px 30px;display:flex;gap:26px">
  <div class="pk rood" style="position:relative;flex:none;width:170px;height:240px;display:flex;align-items:center;justify-content:center;font-size:110px">🧌</div>
  <div style="flex:1"><p class="kop">Trol 1</p>{harten(6, 8)}
  <p style="font-size:21px;margin-top:14px;line-height:1.35">Loopt <b>4 vakjes</b> naar de dichtstbijzijnde held en slaat met zijn knots.</p>
  <p style="font-size:21px;margin-top:10px;color:#f0a093"><b style="color:#f0a093">⚔ 3 schade</b> · naast hem</p></div></div>
<p class="abs disp" style="{st(0, 478, 1280)}text-align:center;font-size:24px;color:#f0c676">Wie kan hij raken?</p>
{held(420, "🧙", "Tovenaar")}{held(560, "🦉", "Uil")}{held(700, "🛡️", "Strijder")}
<div class="lijnknop" style="{st(560, 676, 160, 56)}">Niemand</div>"""


@vel("Buit", "Een verslagen monster krijgt een rood zegel. Wat hij achterlaat verschijnt even in een omlijsting: goud naar de groep, een voorwerp naar de held met de leegste rugzak, XP naar wie de laatste klap gaf. <b>Sleep</b> het voorwerp naar een andere held als jullie dat anders willen. Een tik ruimt het op.")
def v_buit():
    m = (monsterkaart(360, 46, "Trol 1", "🧌", 0, 8, None, "", "vaag")
         + monsterkaart(576, 46, "IJsheks", "🧙‍♀️", 5, 5, "🏹 1 · 4 vakjes", "", r2=True))
    return tafel(monsters=m) + f"""<div class="stempel" style="{st(375, 110)}">Verslagen</div>
<div class="lijst goud" style="{st(470, 190, 400, 250)}padding:22px 28px">
<p class="kop" style="font-size:26px">Buit</p>
<p style="font-size:21px;margin-top:12px">● <b>+12 goud</b> voor de groep</p>
<p style="font-size:21px;margin-top:8px">🧪 Helende drank → <b>Uil</b> <span class="sub">(rugzak het leegst)</span></p>
<p style="font-size:21px;margin-top:8px">⭐ <b>+6 XP</b> → Tovenaar <span class="sub">(laatste klap)</span></p></div>"""


@vel("Nieuw niveau", "Een held die een niveau stijgt krijgt meteen +1 max hartje en <b>kiest 1 van 3 talentkaarten</b>: tikken kiest, twee keer tikken neemt hem. <b>Later kiezen</b> mag altijd; de kaarten wachten dan onder Groei.")
def v_niveau():
    tk = lambda x, rot, dy, n, ico, t, c="": (f'<div class="pk ak k-talent {oud(n)} {c}" style="{st(x, 300 + dy, 220, 300)}transform:rotate({rot}deg);padding:24px 16px">'
                                            f'<span class="ico" style="font-size:64px">{ico}</span><p class="anaam" style="font-size:26px">{n}</p><p class="atekst" style="font-size:19px">{t}</p></div>')
    return tafel(hand=False) + f"""<div class="dim"></div>
<p class="abs disp" style="{st(0, 90, 1280)}text-align:center;font-size:50px;color:#f0c676;text-shadow:0 0 30px rgba(240,198,118,.5)">Tovenaar is nu niveau 3!</p>
<p class="abs" style="{st(0, 166, 1280)}text-align:center;font-size:24px;color:#e9dcc4">+1 max hartje · kies een talent</p>
{tk(296, -5, 20, "Heet vuur", "🔥", "Vuur doet 1 schade meer")}
{tk(530, 0, -10, "Diepvries", "❄️", "IJs bevriest 1 ronde langer", "goud gloei")}
{tk(764, 5, 20, "Taai", "🛡️", "+1 verdediging")}
<p class="abs" style="{st(0, 680, 1280)}text-align:center;font-size:20px;color:#b8b1a5;font-style:italic">later kiezen</p>"""


TABS = ["🎒", "⭐", "🛡️"]


@vel("Heldenboek: rugzak", "Het heldenboek is een omlijsting met tabs rechts (🎒 rugzak, ⭐ groei, 🛡️ waarden). <b>Tik</b> een voorwerp om te lezen wat het doet, <b>twee keer tikken</b> gebruikt of draagt het. <b>Slepen</b> naar een held links onderin geeft het weg; naar een plek links draagt het.")
def v_rugzak():
    slot = lambda x, y, n, g, naam: (f'<div style="position:absolute;{st(x, y, 190, 86)}"><p class="sub" style="font-size:16px">{n}</p>'
                                     + (f'<div class="pk glad" style="{st(0, 22, 190, 64)}display:flex;align-items:center;gap:10px;padding:0 12px;font-size:18px"><span style="font-size:30px">{g}</span>{naam}</div>' if g
                                        else f'<div class="leegvak" style="position:absolute;{st(0, 22, 190, 64)}">leeg</div>') + "</div>")
    vak = lambda i, g, naam, extra="": (f'<div class="pk k-voorwerp {oud(naam or "")}{extra}" style="{st(560 + (i % 4) * 118, 120 + (i // 4) * 150, 104, 132)}display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-size:16px;line-height:1.2">'
                                        f'<span style="font-size:46px">{g}</span>{naam}</div>' if g else
                                        f'<div class="leegvak" style="position:absolute;{st(560 + (i % 4) * 118, 120 + (i // 4) * 150, 104, 132)}"></div>')
    items = [("🧪", "Helende drank ×2", " gloei"), ("🍞", "Brood", ""), ("🗝️", "Oude sleutel", ""), ("🏺", "Vuurpot", ""), None, None, None]
    vakken = "".join(vak(i, *it) if it else vak(i, None, None) for i, it in enumerate(items + [None]))
    inhoud = f"""<p class="kop">Tovenaar</p><p class="sub">● 20 goud van de groep</p>
<div style="position:absolute;left:44px;top:100px;width:440px;height:360px">
  <div style="position:absolute;left:150px;top:60px;font-size:130px;opacity:.3">🧙</div>
  {slot(0, 0, "wapen", "🪄", "Toverstaf")}{slot(250, 0, "andere hand", None, None)}
  {slot(0, 230, "lichaam", "🧥", "Sterrenmantel")}{slot(250, 230, "sieraad", "💍", "Ring van vuur")}</div>
<p class="abs sub" style="left:560px;top:84px;font-size:18px">Rugzak 5 van 8</p>{vakken}
<p class="abs sub" style="left:44px;top:500px;font-size:16px">geven aan</p>
<div class="lijst rond ik" style="{st(44, 526)}">🦉</div><div class="lijst rond ik" style="{st(116, 526)}">🛡️</div>"""
    return boek(TABS, 0, inhoud, "Helende drank", "+3 hartjes. Drinken mag altijd, ook buiten je beurt.", "tik twee keer om te drinken")


@vel("Heldenboek: groei", "Hoe ver de held is, in inkt: XP tot het volgende niveau, zijn talenten en zijn meesterschap per wapen. Talenten die nog gekozen kunnen worden, liggen hier klaar. <b>Goed idee!</b> en <b>Doel bereikt</b> geeft de spelleider, niet de held zelf.")
def v_groei():
    tal = lambda x, n, ico, t, c="": (f'<div class="pk ak k-talent {oud(n)} {c}" style="{st(x, 290, 170, 220)}padding:18px 12px"><span class="ico">{ico}</span>'
                                    f'<p class="anaam">{n}</p><p class="atekst">{t}</p></div>')
    inhoud = f"""<p class="kop">Tovenaar · niveau 2</p>
<p style="font-size:20px;margin-top:24px">⭐ 14 van 20 XP</p><div class="inkt" style="width:520px;margin-top:8px"><i style="width:70%"></i></div>
<p class="sub" style="margin-top:6px">nog 6 XP tot niveau 3</p>
<p style="font-size:20px;margin-top:22px">🪄 Toverstaf: 7 van 10 treffers tot meesterschap</p><div class="inkt" style="width:520px;margin-top:8px"><i style="width:70%"></i></div>
<p class="abs sub" style="left:44px;top:262px;font-size:18px">talenten</p>
{tal(44, "Heet vuur", "🔥", "Vuur doet 1 schade meer")}{tal(234, "Twee kansen", "🎲", "gooi twee keer, de beste telt", "r2")}
<div class="leeg" style="{st(424, 290, 170, 220)}font-size:17px">volgend talent<br>op niveau 3</div>
<div style="position:absolute;left:660px;top:100px;width:360px">
<p class="sub" style="font-size:18px">verdiend</p>
<p style="font-size:19px;margin-top:8px;line-height:1.6">🧌 Trol verslagen · 6 XP<br>💡 Goed idee! (de brug) · 3 XP<br>🏁 Doel bereikt · 5 XP</p></div>"""
    return boek(TABS, 1, inhoud, "Groei", "Bij een nieuw niveau: +1 max hartje en een talent naar keuze.", "tik een talent om te lezen wat het doet")


@vel("Heldenboek: waarden", "Elke waarde laat zien <b>waar hij vandaan komt</b> (basis, niveau, voorwerp, effect). Alles is aan te passen: twee keer tikken op een waarde geeft − en +; zo blijft de app volgen wat er aan tafel bedacht wordt. Effecten tellen hun rondes zelf af.")
def v_waarden():
    rij = lambda y, ico, n, w, bron, open_=False: (f'<div style="position:absolute;left:44px;top:{y}px;width:600px;display:flex;align-items:center;gap:14px">'
                                                 f'<span style="font-size:32px;width:44px">{ico}</span><span style="font-size:22px;width:170px">{n}</span>'
                                                 + (f'<span class="pm"><span>−</span>{w}<span>+</span></span>' if open_ else f'<span class="disp" style="font-size:30px;width:90px">{w}</span>')
                                                 + f'<span class="sub" style="font-size:17px;margin-left:12px">{bron}</span></div>')
    inhoud = f"""<p class="kop">Tovenaar · waarden</p>
{rij(100, "♥", "Hartjes", "4/5", "basis 4 · niveau 2: +1")}
{rij(170, "⚔️", "Kracht", "2", "basis 1 · toverstaf: +1", True)}
{rij(240, "🛡️", "Verdediging", "1", "basis 1")}
{rij(310, "👣", "Snelheid", "4", "vakjes per beurt")}
<p class="abs sub" style="left:700px;top:84px;font-size:18px">effecten</p>
<div class="lijst" style="{st(700, 116, 320, 64)}display:flex;align-items:center;gap:12px;padding:0 16px;font-size:19px"><span style="font-size:28px">🔥</span>Brandt · <b>2 rondes</b></div>
<div class="lijst" style="{st(700, 196, 320, 64)}display:flex;align-items:center;gap:12px;padding:0 16px;font-size:19px"><span style="font-size:28px">⚔️</span>Moed +1 · <b>1 ronde</b></div>
<div class="leegvak" style="position:absolute;{st(700, 276, 320, 64)}">+ effect</div>"""
    return boek(TABS, 2, inhoud, "Kracht 2", "Telt op bij je d20 als je aanvalt.", "− en + om aan te passen")


@vel("Grimoire", "Zoals besloten: één bladzijde per school, spreuken als sigils rond de cirkel, tabs aan de snede alleen voor scholen die de held kent. <b>Tik</b> kiest, <b>twee keer tikken</b> spreekt (het boek sluit, daarna tik je het doelwit). Een tik naast het boek sluit het.")
def v_grimoire():
    s = (HIER / "indeling.html").read_text(encoding="utf-8")
    i = s.index('id="grimoire"')
    a = s.index("<svg", i)
    b = s.index("</svg>", a) + 6
    return s[a:b]


@vel("Monster kiezen", "De + achter de monsters opent de carrousel over de monsterhelft. <b>Veeg</b> door alle soorten, de tabjes filteren. <b>Tik</b> kiest, − en + zet het aantal, <b>twee keer tikken</b> zet ze op tafel. Ze doen meteen mee, achteraan deze ronde. Achteraan staan <b>📷 Foto</b> en <b>+ Zelf maken</b>.")
def v_carrousel():
    klein = lambda x, n, g, c="": (f'<div class="pk rood k-monster {oud(n)} {c}" style="{st(x, 110, 150, 216)}padding:10px;text-align:center;opacity:.7"><div style="height:120px;display:flex;align-items:center;justify-content:center;font-size:64px">{g}</div>'
                                   f'<p class="disp" style="font-size:20px">{n}</p></div>')
    return tafel(monsters="") + f"""<div class="dim" style="height:420px;bottom:auto;background:rgba(4,4,5,.85)"></div>
<p class="abs" style="left:40px;top:24px"><span class="chip aan">Alle</span><span class="chip">Zelf gemaakt</span><span class="chip">Bos</span><span class="chip">Grot</span><span class="chip">IJs</span></p>
{klein(60, "Wolf", "🐺", "r2")}{klein(230, "Skelet", "💀")}
<div class="pk rood goud gloei" style="{st(420, 70, 300, 290)}padding:14px 18px;display:flex;gap:14px">
  <div style="width:110px;display:flex;align-items:center;justify-content:center;font-size:80px">🧌</div>
  <div style="flex:1"><p class="disp" style="font-size:26px">Trol</p>{harten(8, 8)}
  <p style="font-size:17px;margin-top:6px;line-height:1.45">👣 3 vakjes<br>⚔️ knots · 3 · naast<br>🔥 zwak voor vuur<br>⭐ 6 XP</p>
  <p class="sub" style="font-size:16px;font-style:italic;margin-top:6px">Groot, traag, stampt alles plat.</p></div></div>
<p class="abs pm" style="left:494px;top:370px;color:#ebe6dc"><span style="border-color:#cfa95e;color:#f0c676">−</span>2<span style="border-color:#cfa95e;color:#f0c676">+</span></p>
{klein(760, "IJsheks", "🧙‍♀️", "r2")}{klein(930, "Spin", "🕷️")}
<div class="leeg" style="{st(1100, 110, 140, 100)}font-size:18px;color:#d8d0c2">📷 Foto</div>
<div class="leeg" style="{st(1100, 226, 140, 100)}font-size:18px;color:#d8d0c2">+ Zelf<br>maken</div>"""


@vel("Monster zelf maken", "Alleen <b>de naam</b> is nodig; de rest heeft al een gewone waarde. Grote − en + voor de getallen, tikken voor de keuzes. <b>Op tafel</b> zet hem meteen in het spel; het vinkje bewaart hem ook bij Zelf gemaakt.")
def v_maken():
    rij = lambda y, n, w: f'<div style="position:absolute;left:330px;top:{y}px;display:flex;align-items:center;gap:20px"><span style="font-size:21px;width:120px">{n}</span><span class="pm"><span>−</span>{w}<span>+</span></span></div>'
    keus = lambda y, n, opts, aan: (f'<div style="position:absolute;left:330px;top:{y}px;display:flex;align-items:center;gap:10px"><span style="font-size:21px;width:130px">{n}</span>'
                                    + "".join(f'<span style="padding:8px 16px;border-radius:20px;border:2px solid {"#cfa95e" if o == aan else "rgba(200,185,160,.4)"};font-size:19px;{"background:rgba(207,169,94,.18);color:#f0c676;font-weight:700" if o == aan else ""}">{o}</span>' for o in opts) + "</div>")
    return tafel(hand=False) + f"""<div class="dim"></div>
<div class="lijst" style="{st(170, 50, 940, 610)}padding:30px 40px">
  <div style="position:absolute;left:40px;top:40px;width:240px;height:300px;border:2px dashed rgba(200,185,160,.45);border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:90px">🐸<p style="font-size:17px;color:#b8b1a5">tik: foto of plaatje</p></div>
  <p style="position:absolute;left:330px;top:36px;font-size:17px;color:#b8b1a5">naam</p>
  <p class="disp" style="position:absolute;left:330px;top:58px;width:520px;font-size:38px;border-bottom:2px solid #b8b1a5;padding-bottom:4px">Moerasbeest<span style="opacity:.5">|</span></p>
  {rij(140, "♥ Hartjes", "6")}{rij(210, "⚔️ Schade", "2")}{rij(280, "👣 Snelheid", "3")}
  {keus(360, "Aanval", ["naast", "ver weg"], "naast")}
  {keus(430, "Zwak voor", ["🔥", "❄️", "⚡", "niets"], "🔥")}
  <p style="position:absolute;left:40px;top:520px;font-size:20px"><span style="display:inline-block;width:26px;height:26px;border:2px solid #b8b1a5;border-radius:4px;vertical-align:middle;text-align:center;line-height:22px">✓</span> &nbsp;ook bewaren bij Zelf gemaakt</p>
</div>
<div class="goudknop" style="{st(880, 560, 200, 72)}font-size:24px">Op tafel</div>"""


@vel("Foto als monster", "📷 opent meteen de camera met een kader in de vorm van een kaart. Na de foto: <b>Lijkt op…</b> kiest de waarden (een bestaande soort, of zwak / gewoon / sterk; niets kiezen is gewoon). <b>Op tafel</b>: drie tikken van figuur tot monster. De foto blijft op de tablet.")
def v_foto():
    hoek = lambda x, y, r: f'<path d="M{x},{y + 40 * r[1]} L{x},{y} L{x + 40 * r[0]},{y}" fill="none" stroke="#f0c676" stroke-width="5"/>'
    return f"""<div class="abs" style="{st(0, 0, 820, 800)}background:radial-gradient(ellipse at 45% 55%,#5a5040 0%,#2b2620 50%,#121110 100%)"></div>
<div class="abs" style="{st(250, 170)}font-size:250px;filter:saturate(.7) drop-shadow(0 20px 20px rgba(0,0,0,.6))">🧌</div>
<svg class="abs" style="left:0;top:0" width="820" height="800">{hoek(230, 110, (1, 1))}{hoek(590, 110, (-1, 1))}{hoek(230, 690, (1, -1))}{hoek(590, 690, (-1, -1))}</svg>
<p class="abs" style="{st(0, 40, 820)}text-align:center;font-size:20px;color:#e9dcc4">zet de figuur in het kader</p>
<div class="abs" style="{st(690, 360, 96, 96)}border-radius:50%;border:5px solid #ebe6dc;box-shadow:inset 0 0 0 6px #121110;background:#ebe6dc"></div>
<div class="abs" style="{st(820, 0, 460, 800)}background:#101011"></div>{mist() if False else ''}
<div class="pk rood goud" style="{st(900, 60, 300, 400)}padding:14px;text-align:center">
  <div style="height:250px;background:radial-gradient(ellipse at 50% 55%,#5a5040,#2b2620);display:flex;align-items:center;justify-content:center;font-size:150px">🧌</div>
  <p class="disp" style="font-size:26px;margin-top:10px">Monster 3</p>{harten(6, 6)}</div>
<p class="abs disp" style="{st(860, 500)}font-size:22px;color:#f0c676">Lijkt op…</p>
<p class="abs" style="{st(860, 540, 400)}line-height:2.6"><span class="chip">zwak</span><span class="chip aan">gewoon</span><span class="chip">sterk</span><br><span class="chip">🧌 Trol</span><span class="chip">🐺 Wolf</span><span class="chip">…</span></p>
<div class="goudknop" style="{st(960, 690, 200, 70)}font-size:24px">Op tafel</div>"""


@vel("Monster aanpassen", "Twee keer tikken op een monster opent zijn kaart. Hier pas je alles aan wat er aan tafel gebeurt: hartjes, waarden, effecten (× haalt weg), een kleurteken dat ook op de figuur kan. <b>Van tafel halen</b> telt niet als verslagen (geen buit, geen XP).")
def v_aanpassen():
    return tafel(hand=False) + f"""<div class="dim"></div>
<div class="lijst rood" style="{st(240, 50, 800, 600)}padding:30px 36px">
  <div class="pk rood" style="left:36px;top:36px;width:240px;height:300px;display:flex;align-items:center;justify-content:center;font-size:150px">🧌</div>
  <div style="position:absolute;left:310px;top:30px"><p class="kop" style="font-size:36px">Trol 1</p><p class="sub">Trol · niveau 2</p></div>
  <div style="position:absolute;left:310px;top:120px;display:flex;align-items:center;gap:20px"><span style="font-size:22px;width:160px;color:#e07a6c">♥ Hartjes</span><span class="pm"><span>−</span>6 / 8<span>+</span></span></div>
  <div style="position:absolute;left:310px;top:190px;display:flex;align-items:center;gap:20px"><span style="font-size:22px;width:160px">⚔️ Kracht</span><span class="pm"><span>−</span>3<span>+</span></span></div>
  <div style="position:absolute;left:310px;top:260px;display:flex;align-items:center;gap:20px"><span style="font-size:22px;width:160px;white-space:nowrap">🛡️ Verdediging</span><span class="pm"><span>−</span>2<span>+</span></span></div>
  <p style="position:absolute;left:36px;top:370px;font-size:18px;color:#b8b1a5">effecten</p>
  <p style="position:absolute;left:36px;top:398px"><span class="med" style="font-size:19px;padding:6px 14px">❄ bevroren · 2 rondes &nbsp;×</span> <span class="med" style="font-size:19px;padding:6px 14px;border-style:dashed;color:#b8b1a5;border-color:#b8b1a5">+ effect</span></p>
  <p style="position:absolute;left:36px;top:470px;font-size:18px;color:#b8b1a5">kleurteken</p>
  <p style="position:absolute;left:36px;top:498px;display:flex;gap:14px">{''.join(f'<span style="width:44px;height:44px;border-radius:50%;background:{c};border:3px solid {"#ebe6dc" if i == 1 else "rgba(255,255,255,.25)"}"></span>' for i, c in enumerate(["transparent", "#b0402f", "#2e5c96", "#3c7a34", "#cfa95e"]))}</p>
  <p style="position:absolute;right:40px;bottom:36px;font-size:20px;color:#f0a093;text-decoration:underline">van tafel halen</p>
</div>"""


@vel("Spelleider", "🎲 schuift het spelleiderblad open. Grote knoppen voor wat de spelleider tijdens het spel doet. <b>Goed idee!</b> en <b>Buit</b> vragen daarna één tik op een held. <b>Terug</b> draait de laatste stap terug. Spelinstellingen (leveltempo, opslaan, regels) zitten achter ⚙️, niet in de weg.")
def v_spelleider():
    k = lambda y, ico, n, t, c="": (f'<div class="lijst {c}" style="{st(850, y, 390, 78)}display:flex;align-items:center;gap:16px;padding:0 20px">'
                                  f'<span style="font-size:36px">{ico}</span><div><p class="disp" style="font-size:22px">{n}</p><p class="sub" style="font-size:16px">{t}</p></div></div>')
    return tafel() + f"""<div class="dim" style="background:rgba(4,4,5,.6)"></div>
<div class="abs" style="{st(820, 0, 460, 800)}background:linear-gradient(90deg,rgba(10,10,11,.6),#101011 20%);border-left:1px solid #3b3326"></div>
<p class="abs disp" style="{st(850, 30)}font-size:30px;color:#f0c676">Spelleider</p>
{k(90, "💡", "Goed idee!", "+3 XP · tik daarna een held", "goud")}
<p class="abs" style="{st(870, 178)}display:flex;gap:12px"><span class="lijst rond ik" style="position:relative">🧙</span><span class="lijst rond ik" style="position:relative">🦉</span><span class="lijst rond ik" style="position:relative">🛡️</span></p>
{k(250, "🏁", "Doel bereikt", "+5 XP voor iedereen")}
{k(340, "🎁", "Buit geven", "goud of een voorwerp")}
{k(430, "🏪", "Winkel", "kopen en verkopen")}
{k(520, "↶", "Terug", "laatste stap ongedaan")}
<div class="lijnknop" style="{st(850, 640, 120, 56)}">⚙️ Spel</div>"""


@vel("Logboek", "📜 opent het verhaal van het avontuur, nieuwste bovenaan, in gewone zinnen. Handig voor ‘wat gebeurde er net?’ en voor ruzie over wie de trol versloeg. Later te exporteren als verhaaltje. Tik naast het logboek om het te sluiten.")
def v_logboek():
    regels = [("Ronde 3", None), ("🧙", "Tovenaar: <b>IJs</b> op Trol 1, raak (17+2). 2 schade, bevroren 2 rondes."),
              ("🧙‍♀️", "IJsheks: ijspijl op Strijder, mis (6+1)."), ("🛡️", "Strijder drinkt een helende drank: +3 hartjes."),
              ("Ronde 2", None), ("💡", "<b>Goed idee!</b> Uil laat de brug instorten: +3 XP."),
              ("🧌", "Trol 1 komt erbij (foto, lijkt op Trol)."), ("🦉", "Uil: <b>Vuur</b> op IJsheks, raak. 2 schade.")]
    h, y = "", 110
    for a, b in regels:
        if b is None:
            h += f'<p class="disp" style="position:absolute;left:36px;top:{y}px;font-size:20px;color:#f0c676">{a}</p>'; y += 40
        else:
            h += f'<p style="position:absolute;left:36px;top:{y}px;width:440px;font-size:19px;line-height:1.3"><span style="font-size:24px;margin-right:8px">{a}</span>{b}</p>'; y += 62
    return tafel() + f"""<div class="dim" style="background:rgba(4,4,5,.6)"></div>
<div class="lijst" style="{st(40, 30, 520, 740)}padding:28px 36px"><p class="kop">Logboek</p><p class="sub">Het IJsbos</p>{h}</div>"""


@vel("Winkel", "De winkel is een omlijsting zoals het heldenboek, met de voorwerpen als kaarten. Goud is van de groep. <b>Tik</b> leest wat een voorwerp doet, <b>twee keer tikken</b> koopt het voor de held die aan de beurt is (kies een ander portret om voor hem te kopen). Verkopen: sleep uit de rugzak naar de toonbank, voor de halve prijs.")
def v_winkel():
    w = lambda i, g, n, p, c="": (f'<div class="pk k-voorwerp {oud(n)} {c}" style="{st(44 + (i % 5) * 196, 110 + (i // 5) * 210, 176, 190)}display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">'
                                f'<span style="font-size:58px">{g}</span><p class="disp" style="font-size:19px;margin-top:4px">{n}</p><p style="font-size:18px;color:#5c2a10;font-weight:700">● {p}</p></div>')
    items = [("🧪", "Helende drank", 5), ("🗡️", "Zwaard", 15, "gloei"), ("🛡️", "Schild", 12), ("🏺", "Vuurpot", 6), ("🍞", "Brood", 1),
             ("🏹", "Boog", 14), ("💍", "Ijsring", 20), ("🕯️", "Kaars", 2)]
    inhoud = f"""<p class="kop">De Gekke Ketel <span class="sub" style="font-family:'Alegreya Sans'">· winkel</span></p>
<p class="abs" style="right:44px;top:40px;font-size:24px;font-weight:700;color:#f0c676">● 20 goud</p>
{''.join(w(i, *it) for i, it in enumerate(items))}
<div class="leegvak" style="position:absolute;{st(828, 320, 176, 190)}flex-direction:column">toonbank<br><span style="font-size:15px">sleep hier om te verkopen</span></div>
<p class="abs sub" style="left:44px;top:548px;font-size:17px">kopen voor</p>
<div class="lijst rond ik gloei" style="{st(44, 572)}width:48px;height:48px;font-size:22px">🧙</div><div class="lijst rond ik" style="{st(104, 572)}width:48px;height:48px;font-size:22px">🦉</div><div class="lijst rond ik" style="{st(164, 572)}width:48px;height:48px;font-size:22px">🛡️</div>"""
    return boek(["🏪", "🎒"], 0, inhoud, "Zwaard · 15 goud", "+1 kracht zolang je het draagt. Wapen.", "tik twee keer om te kopen")


# ---------------------------------------------------------------- uitvoer
def pagina(vellen):
    blokken = ""
    for n, (titel, uitleg, f) in enumerate(vellen, 1):
        blokken += f'<div class="blok"><div class="vel">{f()}</div><div class="uitleg"><span class="titel">{titel}</span>{uitleg}</div></div>\n'
    return f"""<!doctype html><html lang="nl"><head><meta charset="utf-8">
<title>Heldenbord — schermen in Nevel</title><link rel="stylesheet" href="{FONTS}">
<style>{CSS}{stijl.MIST_CSS}</style></head><body>
{RAFEL}
{blokken}</body></html>"""


def main():
    uit = HIER / "schermen.html"
    uit.write_text(pagina(VELLEN), encoding="utf-8")
    print("geschreven:", uit, "-", len(VELLEN), "vellen")
    if "--delen" in sys.argv:
        map_ = Path(sys.argv[sys.argv.index("--delen") + 1])
        for k in range(0, len(VELLEN), 6):
            (map_ / f"deel{k // 6 + 1}.html").write_text(pagina(VELLEN[k:k + 6]), encoding="utf-8")


if __name__ == "__main__":
    main()
