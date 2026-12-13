"""Bouwt prototype/voorstel-hud.html: VOORSTEL voor een volwassener HUD (13 december 2026, nog niet besloten).

- leven en mana als balken (geen hartjes meer), verticaal naast het portret zoals in MM7
- een gordel met vier snelvakken voor drankjes; er past een kleine drank, een drank of een grote drank in
- de rugzak als groot raster, zoals de inventaris in Morrowind (en als alternatief MM7, met voorwerpen van verschillende grootte)
- lijn-iconen in inkt en silhouetten in plaats van emoji

Hergebruikt bouw-schermen.py (stijl, mist, omlijsting, kaarten).
Gebruik:  python bouw-voorstel.py [--delen MAP]
"""
import importlib.util
import sys
from pathlib import Path

HIER = Path(__file__).parent
_sp = importlib.util.spec_from_file_location("schermen", HIER / "bouw-schermen.py")
sch = importlib.util.module_from_spec(_sp)
_sp.loader.exec_module(sch)
st, oud, mist = sch.st, sch.oud, sch.mist

# ------------------------------------------------------------------ iconen in inkt (48 x 48, midden 0,0)
ICOON = {
    "zwaard": "M-16,16 L12,-12 L16,-16 L16,-12 L-12,16 M-14,6 L-6,14 M-18,18 L-14,14",
    "vlam": "M0,20 C-14,14 -14,0 -4,-8 C-4,0 2,2 2,-6 C2,-14 8,-18 8,-18 C8,-8 16,0 14,10 C12,18 6,20 0,20 Z",
    "ijs": "M0,-18 L0,18 M-16,-9 L16,9 M-16,9 L16,-9 M0,-11 L-4,-15 M0,-11 L4,-15 M0,11 L-4,15 M0,11 L4,15",
    "blad": "M-14,16 C-16,-6 4,-18 16,-16 C16,2 4,16 -14,16 Z M-14,16 L8,-8",
    "rugzak": "M-14,-6 h28 v24 h-28 Z M-8,-6 v-5 a8,8 0 0,1 16,0 v5 M-14,4 h28 M-4,4 v5 h8 v-5",
    "boek": "M0,-12 C-8,-16 -16,-16 -20,-14 V14 C-16,12 -8,12 0,16 C8,12 16,12 20,14 V-14 C16,-16 8,-16 0,-12 Z M0,-12 V16",
    "groei": "M-16,14 L-4,2 L4,8 L16,-8 M8,-8 h8 v8",
    "rol": "M-14,-14 h22 a4,4 0 0,1 0,8 h-22 a4,4 0 0,1 0,-8 Z M-10,-6 v20 h22 v-20 M-5,0 h12 M-5,6 h12",
    "d20": "M0,-18 L16,-9 L16,9 L0,18 L-16,9 L-16,-9 Z M0,-9 L8,5 L-8,5 Z M0,-18 L0,-9 M16,9 L8,5 M-16,9 L-8,5",
    "schild": "M0,-18 L16,-12 C16,4 10,12 0,18 C-10,12 -16,4 -16,-12 Z",
    "brood": "M-16,6 C-18,-6 -6,-12 0,-12 C6,-12 18,-6 16,6 Z M-16,6 h32 v6 h-32 Z M-6,-8 l-3,6 M2,-10 l-2,7 M9,-8 l-2,6",
    "sleutel": "M-12,-4 a7,7 0 1,0 0.1,0 M-5,-4 h22 M12,-4 v6 M17,-4 v5",
    "staf": "M-14,18 L10,-10 M10,-10 a5,5 0 1,0 0.1,0",
    "boog": "M-10,-18 C10,-10 10,10 -10,18 M-10,-18 L-10,18 M-10,0 h24 M14,0 l-5,-4 M14,0 l-5,4",
    "ring": "M0,2 a10,10 0 1,0 0.1,0 M-4,-8 l4,-6 l4,6",
    "edelsteen": "M-10,-8 h20 l6,6 l-16,16 l-16,-16 Z M-16,-2 h32 M-6,-8 l-4,6 l10,16 M6,-8 l4,6",
    "mantel": "M-6,-16 h12 l12,30 h-36 Z M-6,-16 l6,8 l6,-8",
}


def icoon(naam, kleur="#24170c", maat=48, dik=2.2):
    return (f'<svg width="{maat}" height="{maat}" viewBox="-24 -24 48 48"><path d="{ICOON[naam]}" fill="none" stroke="{kleur}" '
            f'stroke-width="{dik}" stroke-linecap="round" stroke-linejoin="round"/></svg>')


# ------------------------------------------------------------------ silhouetten
SIL = {
    "tovenaar": "M0,-62 C-20,-62 -30,-44 -32,-24 L-38,30 C-56,40 -66,62 -68,90 L68,90 C66,62 56,40 38,30 L32,-24 C30,-44 20,-62 0,-62 Z",
    "uil": "M0,-50 C-30,-50 -40,-24 -40,0 C-40,30 -26,60 0,70 C26,60 40,30 40,0 C40,-24 30,-50 0,-50 Z M-34,-46 L-22,-36 M34,-46 L22,-36",
    "strijder": "M0,-60 C-16,-60 -24,-46 -24,-30 C-24,-18 -18,-10 -14,-6 C-40,-2 -60,16 -64,40 L-68,90 L68,90 L64,40 C60,16 40,-2 14,-6 C18,-10 24,-18 24,-30 C24,-46 16,-60 0,-60 Z",
    "trol": "M-8,-54 C10,-58 24,-46 24,-30 C44,-26 60,-8 64,18 L70,80 L-70,80 L-62,18 C-58,-8 -40,-26 -24,-30 C-26,-44 -22,-52 -8,-54 Z M56,-10 L80,-60 L90,-56 L66,-4 Z",
    "heks": "M0,-76 L-22,-14 C-40,-4 -52,30 -56,80 L56,80 C52,30 40,-4 22,-14 Z M-50,-14 L50,-14",
}


def silhouet(naam, w, h, gloed="rgba(208,87,74,.35)", vul="#14100d"):
    return (f'<svg width="{w}" height="{h}" viewBox="-80 -80 160 170" preserveAspectRatio="xMidYMax meet">'
            f'<defs><radialGradient id="g{naam}{w}" cx="50%" cy="35%" r="60%"><stop offset="0" stop-color="{gloed}"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient></defs>'
            f'<rect x="-80" y="-80" width="160" height="170" fill="url(#g{naam}{w})"/>'
            f'<path d="{SIL[naam]}" fill="{vul}" stroke="rgba(240,198,118,.25)" stroke-width="1.5"/></svg>')


# ------------------------------------------------------------------ flessen
def fles(soort, trede, maat=56):
    """soort: leven of mana; trede: 1 klein, 2 gewoon, 3 groot. Drie vormen, twee kleuren."""
    vloei = {"leven": ("#d0574a", "#7a1d12"), "mana": ("#6c9fd6", "#1f3a66")}[soort]
    gid = f"f{soort}{trede}{maat}"
    vorm = {1: ("M-7,-10 h14 v4 C10,-2 12,4 12,10 C12,18 6,22 0,22 C-6,22 -12,18 -12,10 C-12,4 -10,-2 -7,-6 Z", 4),
            2: ("M-5,-18 h10 v10 C14,-4 18,4 18,12 C18,20 10,24 0,24 C-10,24 -18,20 -18,12 C-18,4 -14,-4 -5,-8 Z", 0),
            3: ("M-4,-22 h8 v12 C16,-6 22,2 22,12 C22,22 12,26 0,26 C-12,26 -22,22 -22,12 C-22,2 -16,-6 -4,-10 Z M-22,8 h-4 M22,8 h4", -4)}[trede]
    pad, kurk = vorm
    return (f'<svg width="{maat}" height="{maat}" viewBox="-28 -28 56 56"><defs><linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{vloei[0]}"/><stop offset="1" stop-color="{vloei[1]}"/></linearGradient>'
            f'<clipPath id="c{gid}"><path d="{pad}"/></clipPath></defs>'
            f'<rect x="-28" y="{2 if trede == 1 else 0}" width="56" height="30" fill="url(#{gid})" clip-path="url(#c{gid})"/>'
            f'<path d="{pad}" fill="rgba(255,255,255,.06)" stroke="#d8cfbf" stroke-width="1.6"/>'
            f'<rect x="{-4 if trede == 1 else -4}" y="{-14 + kurk - (6 if trede > 1 else 0) - (4 if trede == 3 else 0)}" width="8" height="6" rx="1" fill="#8a6a3e"/>'
            f'<path d="M-{6 + trede * 2},6 C-{6 + trede * 2},0 -{2 + trede},-2 -{1 + trede},-3" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.4"/></svg>')


# ------------------------------------------------------------------ extra CSS
sch.CSS += """
/* ---- voorstel: volwassener ---- */
.balk{position:relative;height:12px;border:1px solid #5d4e3c;background:#140f0c;border-radius:2px;overflow:hidden;box-shadow:inset 0 1px 3px rgba(0,0,0,.8)}
.balk i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(180deg,#e0705f,#9a2e1c 60%,#6e1c10)}
.balk i.verlies{background:#e8c9a0;opacity:.75}
.balk.mana i{background:linear-gradient(180deg,#8bb6e6,#2e5c96 60%,#1b3560)}
.balk::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.18),transparent 45%,rgba(0,0,0,.25))}
.vbalk{position:absolute;width:18px;border:1px solid #5d4e3c;background:#140f0c;border-radius:2px;overflow:hidden;box-shadow:inset 0 1px 3px rgba(0,0,0,.8)}
.vbalk i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(90deg,#e0705f,#9a2e1c 60%,#6e1c10)}
.vbalk i.verlies{background:#e8c9a0;opacity:.75}
.vbalk.mana i{background:linear-gradient(90deg,#8bb6e6,#2e5c96 60%,#1b3560)}
.vbalk::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.18),transparent 45%,rgba(0,0,0,.25))}
.getal{font-family:Cinzel,serif;font-size:17px;color:#ebe6dc}
.pk .getal{color:#24170c}
.vak{position:absolute;width:68px;height:68px;border:1px solid #5d4e3c;background:radial-gradient(ellipse at 50% 40%,#211c17,#110e0c);box-shadow:inset 0 0 10px rgba(0,0,0,.9);display:flex;align-items:center;justify-content:center}
.vak .tel{position:absolute;right:4px;bottom:1px;font-family:Cinzel,serif;font-size:16px;color:#ebe6dc;text-shadow:0 1px 2px #000}
.vak.gekozen{border:2px solid #cfa95e;box-shadow:inset 0 0 10px rgba(0,0,0,.9),0 0 12px rgba(207,169,94,.5)}
.vak.leeg{opacity:.55}
.kosten{position:absolute;right:12px;top:10px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8bb6e6,#2e5c96 60%,#1b3560);color:#fff;font-family:Cinzel,serif;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 4px rgba(0,0,0,.5);z-index:2}
.letter{font-family:Cinzel,serif;font-size:15px;color:#d8cfbf}
.vel-volw .intentie{border-radius:3px;font-size:16px;letter-spacing:.5px}
.vel-volw .ak .anaam{font-size:19px}
"""


def balk(nu, mx, soort="", verlies=0, w=None):
    stijl = f"--n:{mx};" + (f"width:{w}px;" if w else "")
    v = f'<i class="verlies" style="width:{(nu + verlies) / mx * 100:.1f}%"></i>' if verlies else ""
    return f'<div class="balk {soort}" style="{stijl}">{v}<i style="width:{nu / mx * 100:.1f}%"></i></div>'


def vbalk(x, y, h, nu, mx, soort="", verlies=0):
    v = f'<i class="verlies" style="height:{(nu + verlies) / mx * 100:.1f}%"></i>' if verlies else ""
    return f'<div class="vbalk {soort}" style="{st(x, y, None, h)}--n:{mx}">{v}<i style="height:{nu / mx * 100:.1f}%"></i></div>'


def mkaart(x, y, naam, sil, nu, mx, intentie, mana=None, meds="", cls=""):
    m = f'<div style="margin-top:4px">{balk(mana[0], mana[1], "mana")}</div>' if mana else ""
    return (f'<div class="pk mk rood k-monster {oud(naam)} {cls}" style="{st(x, y, 180, 262)}"><span class="intentie">{intentie}</span>'
            f'<div class="beeld" style="background:radial-gradient(ellipse at 50% 30%,#5a2a1e,#1a100c);overflow:hidden">{silhouet(sil, 150, 146)}</div>'
            f'<p class="naam">{naam}</p><div style="display:flex;align-items:center;gap:8px;margin-top:2px">{balk(nu, mx, w=118)}<span class="getal" style="font-size:15px">{nu}/{mx}</span></div>{m}<p>{meds}</p></div>')


def akaart(x, y, naam, ic, tekst, cls="", rot=0, kosten=None, kleur="#24170c"):
    soort = "k-spreuk" if kosten else "k-actie"
    k = f'<span class="kosten">{kosten}</span>' if kosten else ""
    return (f'<div class="pk ak {soort} {oud(naam)} {cls}" style="{st(x, y)}transform:rotate({rot}deg)">{k}'
            f'<span class="ico" style="margin:14px 0 6px">{icoon(ic, kleur, 52)}</span><p class="anaam">{naam}</p><p class="atekst">{tekst}</p></div>')


def gordel(x, y, vakken, gekozen=None, label=True):
    h = f'<p class="abs letter" style="{st(x, y - 22)}">gordel</p>' if label else ""
    for i, v in enumerate(vakken):
        cls = " gekozen" if i == gekozen else ""
        if v:
            soort, trede, n = v
            h += f'<div class="vak{cls}" style="{st(x + i * 76, y)}">{fles(soort, trede)}<span class="tel">{n}</span></div>'
        else:
            h += f'<div class="vak leeg" style="{st(x + i * 76, y)}"><span class="letter" style="font-size:22px;opacity:.6">+</span></div>'
    return h


# ------------------------------------------------------------------ vel A: spelscherm
def vel_spel():
    volg = "".join(f'<i class="{c}" style="font-family:Cinzel;font-size:16px">{t}</i>' for t, c in
                   [("T", "nu"), ("U", ""), ("S", ""), ("Tr", "m"), ("H", "m")])
    h = mist() + '<div class="vel-volw">'
    h += '<p class="verteller">“De trol snuift en stampt op je af…”</p>'
    h += f'<div class="lijst rond ik" style="{st(1110, 20)}">{icoon("rol", "#e3c07a", 30)}</div><div class="lijst rond ik" style="{st(1188, 20)}">{icoon("d20", "#e3c07a", 30)}</div>'
    h += mkaart(360, 46, "Trol 1", "trol", 6, 8, "⚔ 3 · naast", meds='<span class="med">❄ 1</span>')
    h += mkaart(576, 46, "IJsheks", "heks", 5, 5, "✦ 1 · 4 vakjes", mana=(3, 4))
    h += f'<div class="leeg" style="{st(792, 46, 130, 262)}flex-direction:column;font-size:16px"><span style="font-size:48px;color:#cfa95e">+</span>foto · kiezen</div>'
    h += f'<div class="midden"><span class="ronde">Ronde 3</span><span class="goudtal">● 20 goud</span><span class="volg">{volg}</span></div>'
    h += f'<div class="goudknop" style="{st(1040, 344, 216, 80)}font-size:25px;border-radius:8px">Beurt klaar</div>'
    # held: portret met balken zoals MM7
    h += f'<div class="abs" style="{st(32, 446, 190, 250)}border:2px solid #cfa95e;border-radius:4px;overflow:hidden;background:radial-gradient(ellipse at 50% 30%,#3a3020,#120f0c);box-shadow:0 0 22px rgba(207,169,94,.35)">{silhouet("tovenaar", 190, 250, "rgba(240,198,118,.35)")}</div>'
    h += vbalk(230, 446, 250, 7, 10, "", 2) + vbalk(254, 446, 250, 4, 6, "mana")
    h += f'<p class="abs getal" style="{st(226, 702, 60)}font-size:14px;text-align:left;color:#e07a6c">7</p><p class="abs getal" style="{st(252, 702)}font-size:14px;color:#8bb6e6">4</p>'
    h += f'<p class="abs hnaam" style="{st(32, 712)}font-size:24px">Tovenaar <small>niveau 2</small></p>'
    h += f'<p class="abs" style="{st(32, 748)}"><span class="med r" style="background:none;border-color:#e07a6c;color:#f0a093">brandt 2</span><span class="med" style="background:none;border-color:#7aa8dc;color:#9cc0ea">kracht +1</span></p>'
    # andere helden
    for i, (n, s, l, m) in enumerate([("Uil", "uil", (2, 2), None), ("Strijder", "strijder", (9, 12), None)]):
        y = 446 + i * 128
        h += f'<div class="lijst kp" style="{st(290, y, 96, 116)}padding:0;justify-content:flex-start;overflow:hidden">{silhouet(s, 92, 80, "rgba(240,198,118,.2)")}<p class="letter" style="font-size:14px">{n}</p><div style="width:80px">{balk(l[0], l[1])}</div></div>'
    # hand
    kaarten = [("Aanvallen", "zwaard", "1 schade, naast je", None, -6, 12), ("Vuur", "vlam", "2 schade, 4 vakjes", 1, -2, 0),
               ("IJs", "ijs", "bevriest 2 rondes", 2, 3, 0), ("Genees", "blad", "+3 leven", 2, 7, 12)]
    for i, (n, ic, t, k, rot, dy) in enumerate(kaarten):
        h += akaart(412 + i * 152, 470 + dy, n, ic, t, "blauw" if k else "", rot, k, "#24406b" if k else "#24170c")
    h += gordel(420, 712, [("leven", 3, 1), ("leven", 2, 2), ("mana", 2, 3), None])
    h += f'<p class="abs letter" style="{st(730, 736)}font-size:16px;color:#b8b1a5;font-style:italic">tik twee keer om te drinken</p>'
    # rechts
    for i, (ic, n, w) in enumerate([("rugzak", "Rugzak", "13/40"), ("boek", "Grimoire", ""), ("groei", "Groei", "14/20")]):
        h += f'<div class="lijst zk" style="{st(1050, 470 + i * 72)}border-radius:4px"><span style="display:flex;align-items:center;gap:10px">{icoon(ic, "#e3c07a", 30)}{n}</span><b>{w}</b></div>'
    return h + "</div>"


# ------------------------------------------------------------------ vel B en C: rugzak
VOORWERPEN = [  # (icoon of fles, naam, aantal)
    (("fles", "leven", 1), "Kleine helende drank", 4), (("fles", "leven", 2), "Helende drank", 2), (("fles", "leven", 3), "Grote helende drank", 1),
    (("fles", "mana", 1), "Kleine manadrank", 3), (("fles", "mana", 2), "Manadrank", 1), ("zwaard", "Kort zwaard", 1),
    ("schild", "Houten schild", 1), ("boog", "Jachtboog", 1), ("brood", "Brood", 3), ("sleutel", "Oude sleutel", 1),
    ("rol", "Kaart van het bos", 1), ("edelsteen", "Robijn", 2), ("ring", "IJsring", 1),
]


def vak_inhoud(it, maat=52):
    if isinstance(it, tuple):
        return fles(it[1], it[2], maat)
    return icoon(it, "#d8cfbf", maat - 8, 2)


def poppetje(x, y):
    h = f'<div class="abs" style="{st(x + 70, y + 10)}opacity:.55">{silhouet("tovenaar", 200, 300, "rgba(240,198,118,.18)", "#0c0a08")}</div>'
    plekken = [("wapen", x, y + 30, "staf", "Toverstaf"), ("andere hand", x + 270, y + 30, None, ""),
               ("lichaam", x, y + 190, "mantel", "Sterrenmantel"), ("sieraad", x + 270, y + 190, "ring", "Ring van vuur")]
    for n, px, py, ic, nm in plekken:
        h += f'<p class="abs letter" style="{st(px, py - 22)}font-size:15px;color:#b8b1a5">{n}</p>'
        h += f'<div class="vak{" leeg" if not ic else ""}" style="{st(px, py, 76, 76)}">{icoon(ic, "#d8cfbf", 46, 2) if ic else ""}</div>'
    return h


def vel_rugzak_morrowind():
    h = mist() + f'<div class="lijst" style="{st(24, 20, 1232, 650)}"></div>'
    h += f'<p class="abs disp" style="{st(56, 40)}font-size:28px">Tovenaar</p><p class="abs" style="{st(56, 80)}font-size:17px;color:#b8b1a5">● 20 goud van de groep</p>'
    h += poppetje(56, 150)
    h += gordel(56, 560, [("leven", 3, 1), ("leven", 2, 2), ("mana", 2, 3), None], gekozen=3)
    h += f'<p class="abs letter" style="{st(470, 40)}font-size:18px">Rugzak <span style="color:#b8b1a5">13 van 40 vakken</span></p>'
    k, r, s = 10, 4, 76
    for i in range(k * r):
        cx, cy = 470 + (i % k) * s, 74 + (i // k) * s
        if i < len(VOORWERPEN):
            it, n, a = VOORWERPEN[i]
            cls = " gekozen" if i == 2 else ""
            h += f'<div class="vak{cls}" style="{st(cx, cy, 70, 70)}">{vak_inhoud(it)}' + (f'<span class="tel">{a}</span>' if a > 1 else "") + "</div>"
        else:
            h += f'<div class="vak" style="{st(cx, cy, 70, 70)}opacity:.7"></div>'
    # sleep-spoor van de grote drank naar het lege gordelvak
    h += ('<svg class="abs" style="left:0;top:0" width="1280" height="800"><path d="M 650 110 C 600 300, 400 520, 300 590" fill="none" stroke="#f0c676" stroke-width="3" stroke-dasharray="10 8" opacity=".8"/></svg>')
    h += f'<div class="vak gekozen" style="{st(270, 556, 68, 68)}opacity:.75;transform:rotate(-6deg)">{fles("leven", 3)}</div>'
    h += f'<p class="abs" style="{st(470, 392, 760)}font-size:17px;color:#b8b1a5;line-height:1.5">Elk vak één soort, stapels tot 10. Filters: <span class="chip aan" style="font-size:15px;padding:3px 12px">alles</span><span class="chip" style="font-size:15px;padding:3px 12px">wapens</span><span class="chip" style="font-size:15px;padding:3px 12px">dranken</span><span class="chip" style="font-size:15px;padding:3px 12px">overig</span></p>'
    h += f'<p class="abs letter" style="{st(470, 470)}font-size:15px;color:#b8b1a5">geven aan</p>'
    for i, s_ in enumerate(["uil", "strijder"]):
        h += f'<div class="lijst rond ik" style="{st(470 + i * 72, 496)}overflow:hidden;padding:0">{silhouet(s_, 54, 54, "rgba(240,198,118,.2)")}</div>'
    h += '<div class="onderbalk"><p class="t">Grote helende drank</p><p class="r">+8 leven. Drinken mag altijd, ook buiten je beurt. 1 in de rugzak.</p><p class="hint">sleep naar de gordel · tik twee keer om te drinken</p></div>'
    return h


def vel_rugzak_mm7():
    h = mist() + f'<div class="lijst" style="{st(24, 20, 1232, 650)}"></div>'
    h += f'<p class="abs disp" style="{st(56, 40)}font-size:28px">Tovenaar</p><p class="abs" style="{st(56, 80)}font-size:17px;color:#b8b1a5">● 20 goud van de groep</p>'
    h += poppetje(56, 150)
    h += gordel(56, 560, [("leven", 3, 1), ("leven", 2, 2), ("mana", 2, 3), None])
    k, r, s = 8, 5, 86
    x0, y0 = 470, 74
    h += f'<p class="abs letter" style="{st(x0, 40)}font-size:18px">Rugzak <span style="color:#b8b1a5">40 vakken · wat past, past</span></p>'
    h += f'<div class="abs" style="{st(x0, y0, k * s, r * s)}border:1px solid #5d4e3c;background:repeating-linear-gradient(90deg,transparent 0 {s - 1}px,rgba(93,78,60,.6) {s - 1}px {s}px),repeating-linear-gradient(0deg,transparent 0 {s - 1}px,rgba(93,78,60,.6) {s - 1}px {s}px),#110e0c;box-shadow:inset 0 0 20px rgba(0,0,0,.9)"></div>'
    stukken = [  # kolom, rij, breedte, hoogte, inhoud
        (0, 0, 1, 4, "staf"), (1, 0, 1, 3, "zwaard"), (2, 0, 2, 2, "schild"), (4, 0, 2, 3, "boog"), (6, 0, 2, 2, "mantel"),
        (2, 2, 1, 1, ("fles", "leven", 3)), (3, 2, 1, 1, ("fles", "leven", 2)), (6, 2, 1, 1, ("fles", "leven", 1)), (7, 2, 1, 1, ("fles", "mana", 2)),
        (6, 3, 1, 1, ("fles", "mana", 1)), (2, 3, 2, 1, "brood"), (1, 3, 1, 1, "sleutel"), (7, 3, 1, 1, "edelsteen"), (0, 4, 2, 1, "rol"),
    ]
    for c, rr, w, hh, it in stukken:
        maat = min(w, hh) * s - 6
        if isinstance(it, tuple):
            inhoud = fles(it[1], it[2], maat)
        else:
            inhoud = (f'<svg width="{w * s - 8}" height="{hh * s - 8}" viewBox="{'-10 -24 20 48' if hh > w else '-24 -24 48 48'}" preserveAspectRatio="xMidYMid meet"><path d="{ICOON[it]}" fill="none" stroke="#d8cfbf" stroke-width="{2.2 / max(w, hh) * 1.6:.2f}" stroke-linecap="round" stroke-linejoin="round" transform="rotate({-45 if hh > w and it in ("zwaard", "staf") else 0})"/></svg>')
        h += f'<div class="abs" style="{st(x0 + c * s + 2, y0 + rr * s + 2, w * s - 4, hh * s - 4)}display:flex;align-items:center;justify-content:center;background:rgba(207,169,94,.06);border:{'2px solid #cfa95e;box-shadow:0 0 12px rgba(207,169,94,.5)' if (c, rr) == (2, 2) else '1px solid rgba(207,169,94,.25)'}">{inhoud}</div>'
    h += f'<div class="abs" style="{st(x0 + 4 * s + 2, y0 + 3 * s + 2, 2 * s - 4, 2 * s - 4)}border:2px dashed #cfa95e;display:flex;align-items:center;justify-content:center;text-align:center;font-size:16px;color:#f0c676;background:rgba(207,169,94,.08)">hier past<br>een schild</div>'
    h += '<div class="onderbalk"><p class="t">Grote helende drank</p><p class="r">Geeft leven terug; hoeveel rekent de kern uit. Drinken mag altijd, ook buiten je beurt.</p><p class="hint">sleep naar de gordel · tik twee keer om te drinken</p></div>'
    return h


# ------------------------------------------------------------------ vel D: dranken, balken, regels
def vel_dranken():
    h = mist()
    h += f'<p class="abs disp" style="{st(40, 24)}font-size:26px;color:#f0c676">Dranken</p>'
    dranken = [("leven", 1, "Kleine helende drank", "+2 leven", 3), ("leven", 2, "Helende drank", "+4 leven", 6), ("leven", 3, "Grote helende drank", "+8 leven", 12),
               ("mana", 1, "Kleine manadrank", "+2 mana", 3), ("mana", 2, "Manadrank", "+4 mana", 6), ("mana", 3, "Grote manadrank", "+8 mana", 12)]
    for i, (s_, t, n, e, p) in enumerate(dranken):
        x = 40 + i * 200
        h += (f'<div class="pk k-voorwerp {oud(n)}" style="{st(x, 70, 180, 230)}padding:12px;text-align:center">'
              f'<div style="height:110px;display:flex;align-items:center;justify-content:center">{fles(s_, t, 100)}</div>'
              f'<p class="anaam" style="font-family:Cinzel;font-size:18px;line-height:1.2;min-height:44px">{n}</p><p style="font-size:17px">{e}</p><p style="font-size:16px;color:#5c2a10">● {p}</p></div>')
    h += f'<p class="abs disp" style="{st(40, 330)}font-size:26px;color:#f0c676">Balken</p>'
    h += f'<div class="abs" style="{st(40, 380, 520)}">'
    h += f'<p class="letter" style="font-size:17px">leven · 7 van 10 · net 2 verloren</p><div style="margin-top:8px">{balk(7, 10, "", 2, 520)}</div>'
    h += f'<p class="letter" style="font-size:17px;margin-top:20px">mana · 4 van 6</p><div style="margin-top:8px">{balk(4, 6, "mana", 0, 520)}</div>'
    h += f'<p class="letter" style="font-size:17px;margin-top:20px">bijna verslagen · onder een kwart gloeit de balk</p><div style="margin-top:8px;box-shadow:0 0 14px rgba(224,112,95,.7)">{balk(2, 10, "", 0, 520)}</div>'
    h += '<p style="font-size:16px;color:#b8b1a5;margin-top:16px;line-height:1.45">Traploos zoals in Morrowind, het getal ernaast. Net verloren leven blijft één tel licht staan. Bij de held staan de balken rechtop naast het portret (zoals MM7), op kaarten liggend.</p></div>'
    regels = ["<b>Leven</b>: huidig en maximum, en wat er net af ging (voor het lichte stuk).",
              "<b>Mana</b>: huidig en maximum; per spreuk de kosten.",
              "<b>Dranken</b>: per drank wat hij doet (soort en hoeveel).",
              "<b>Rugzak</b>: per voorwerp zijn vorm (breedte × hoogte) en of het in de gordel mag.",
              "Hoe leven en mana berekend worden (ras, uithoudingsvermogen, kracht, intelligentie, niveau) bedenken we later, in de regels."]
    h += f'<div class="lijst goud" style="{st(600, 340, 640, 300)}padding:22px 28px"><p class="disp" style="font-size:22px;color:#f0c676">Wat de HUD van de kern vraagt</p>'
    h += "".join(f'<p style="font-size:17px;margin-top:12px;line-height:1.4">{r}</p>' for r in regels)
    h += '</div>'
    return h


# ------------------------------------------------------------------ vel E: spel-instellingen, afstanden aan of uit
sch.CSS += """
.schakel{display:inline-block;width:64px;height:34px;border-radius:17px;background:#2a241d;border:1px solid #8a7458;position:relative;vertical-align:middle}
.schakel::after{content:'';position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#8a8073;box-shadow:0 2px 4px rgba(0,0,0,.6)}
.schakel.aan{background:rgba(207,169,94,.35);border-color:#cfa95e}.schakel.aan::after{left:33px;background:#f0c676}
.instel{position:absolute;left:36px;right:36px;display:flex;align-items:center;justify-content:space-between;padding:16px 0;border-bottom:1px solid rgba(138,116,88,.35)}
.instel .n{font-size:21px}.instel .u{font-size:15px;color:#b8b1a5;margin-top:2px}
"""


def vel_instellingen():
    h = mist()
    rij = lambda y, n, u, ctl: f'<div class="instel" style="top:{y}px"><div><p class="n">{n}</p><p class="u">{u}</p></div>{ctl}</div>'
    h += f'<div class="lijst" style="{st(30, 30, 520, 740)}">'
    h += '<p class="disp" style="position:absolute;left:36px;top:28px;font-size:30px;color:#f0c676">Spel</p><p style="position:absolute;left:36px;top:72px;font-size:16px;color:#b8b1a5">Het IJsbos · geldt voor dit avontuur</p>'
    h += rij(110, "Afstanden", "vakjes, bereik en snelheid; uit = jullie bepalen het aan tafel", '<span class="schakel"></span>')
    h += rij(200, "Leveltempo", "hoe snel helden een niveau stijgen", '<span class="pm" style="font-size:24px"><span style="width:42px;height:42px;font-size:24px;border-color:#8a8073;color:#ebe6dc">−</span>1×<span style="width:42px;height:42px;font-size:24px;border-color:#8a8073;color:#ebe6dc">+</span></span>')
    h += rij(290, "Mist beweegt", "staat stil bij batterijbesparing", '<span class="schakel aan"></span>')
    h += rij(380, "Regels", "welke regelset dit avontuur gebruikt", '<span class="chip aan" style="margin:0">eigen regels</span>')
    h += f'<div class="lijnknop" style="{st(36, 640, 180, 56)}">Opslaan</div><div class="lijnknop" style="{st(236, 640, 220, 56)}">Avontuur sluiten</div>'
    h += "</div>"
    for i, (kop, intentie, spreuk, beurt) in enumerate([
            ("Afstanden aan", "⚔ 3 · naast", "2 schade, 4 vakjes", "Loopt <b>4 vakjes</b> naar de dichtstbijzijnde held en slaat met zijn knots."),
            ("Afstanden uit", "⚔ 3", "2 schade", "Valt een held aan met zijn knots.")]):
        x = 590 + i * 340
        h += f'<p class="abs disp" style="{st(x, 34)}font-size:22px;color:{"#b8b1a5" if i == 0 else "#f0c676"}">{kop}</p>'
        h += mkaart(x, 96, "Trol 1", "trol", 6, 8, intentie)
        h += akaart(x + 190, 126, "Vuur", "vlam", spreuk, "blauw", 0, 1, "#24406b")
        h += f'<div class="lijst rood" style="{st(x, 390, 330, 100)}padding:16px 18px;font-size:18px;line-height:1.35"><p class="disp" style="font-size:16px;color:#f0a093">monsterbeurt</p>{beurt}</div>'
    ontwijk = '<svg viewBox="0 0 32 32" width="30" height="30" style="flex:none"><path d="M6 24 C 6 12, 14 8, 24 8 M18 3 L24 8 L18 13" fill="none" stroke="#f0c676" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    h += (f'<div class="lijst goud" style="{st(930, 520, 330, 250)}padding:16px 18px;font-size:17px;line-height:1.4">'
          '<p class="disp" style="font-size:16px;color:#f0c676">uitwijken</p>'
          '<p style="margin-top:6px">Uil schoot met zijn boog. Trol 1 slaat terug:</p>'
          f'<div style="margin-top:12px;display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid rgba(207,169,94,.5);background:rgba(0,0,0,.35)">{ontwijk}<span style="font-size:19px"><b>Uil</b> ontwijkt <b>Trol 1</b></span></div>'
          '<p style="margin-top:12px;font-size:15px;color:#b8b1a5">Gaat vanzelf; geen knop, geen dobbelsteen in beeld. Alleen deze melding.</p></div>')
    h += (f'<p class="abs" style="{st(590, 530, 320)}font-size:17px;color:#b8b1a5;line-height:1.45">Met afstanden aan blijft alles zoals nu: bereik op de kaart, de vraag "binnen 4 vakjes?" en hoe ver een monster loopt.</p>')
    return h


VELLEN = [
    ("Spelscherm", "Volwassener: <b>balken</b> in plaats van hartjes (leven rood, mana blauw, rechtop naast het portret zoals MM7, liggend op kaarten), <b>lijn-iconen in inkt</b> en <b>silhouetten</b> in plaats van emoji, rechte hoeken. Spreukkaarten tonen hun <b>manakosten</b>. Onder de hand de <b>gordel</b>: vier snelvakken met dranken, twee keer tikken drinkt.", vel_spel),
    ("Rugzak (MM7)", "Een raster van <b>40 vakken</b> (8 × 5). Voorwerpen hebben een <b>vorm</b> (zwaard 1 × 3, schild 2 × 2, drank 1 × 1) en wat past, mag mee; tijdens het slepen laat een stippellijn zien waar het past. Links het poppetje met de draagplekken en de <b>gordel</b>: sleep een drank erheen. <b>Slepen</b> verplaatst of draait, <b>twee keer tikken</b> gebruikt.", vel_rugzak_mm7),
    ("Spel-instellingen: afstanden", "Onder <b>⚙ Spel</b> zet je <b>Afstanden</b> aan of uit, ook midden in een gevecht. Uit: geen vakjes op kaarten, intentiebordjes en in de monsterbeurt, geen vraag naar bereik, geen snelheid. Na een aanval met een <b>afstandswapen</b> wijk je vanzelf uit voor een melee-tegenaanval; de app <b>meldt</b> alleen “Uil ontwijkt Trol 1”. Worpen zie je nooit.", vel_instellingen),
    ("Dranken en balken", "Drie maten dranken in twee kleuren, elk met een eigen fles (geen nieuw beeld per drank: vorm × kleur). De balken in detail. De <b>getallen zijn vulling</b>: wat leven, mana en dranken precies zijn, rekent later de kern uit.", vel_dranken),
]


def main():
    uit = HIER / "voorstel-hud.html"
    uit.write_text(sch.pagina(VELLEN), encoding="utf-8")
    print("geschreven:", uit, "-", len(VELLEN), "vellen")
    if "--delen" in sys.argv:
        (Path(sys.argv[sys.argv.index("--delen") + 1]) / "vs.html").write_text(sch.pagina(VELLEN), encoding="utf-8")


if __name__ == "__main__":
    main()
