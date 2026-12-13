"""Bouwt prototype/elementen.html: de bouwstenen van de interface en de variatie in kaarten en grimoire.

Vel 1  kaartsoorten en de zes slijtage-sjablonen
Vel 2  alle andere bouwstenen (omlijsting, knoppen, tabs, tellers, medaillons, ...)
Vel 3+ één grimoire-bladzijde per school, elk met eigen meetkunde, sigilvorm, schikking en sporen

Alles hergebruikt bouw-schermen.py (stijl, kaarten, omlijsting); de grimoire-bladzijden komen uit
één generator met per school alleen data. Zo is er per onderdeel één bron.

Gebruik:  python bouw-elementen.py [--delen MAP]
"""
import importlib.util
import math
import sys
from pathlib import Path

HIER = Path(__file__).parent
_sp = importlib.util.spec_from_file_location("schermen", HIER / "bouw-schermen.py")
sch = importlib.util.module_from_spec(_sp)
_sp.loader.exec_module(sch)
st, oud, harten = sch.st, sch.oud, sch.harten

LABEL = 'position:absolute;font-size:16px;color:#b8b1a5;text-align:center'


# ============================================================ vel 1: kaarten
def kaart(x, y, soort, naam, ico, tekst, sl, w=150, h=210, rand=""):
    return (f'<div class="pk ak {soort} sl{sl} {rand}" style="{st(x, y, w, h)}padding:18px 10px">'
            f'<span class="ico">{ico}</span><p class="anaam">{naam}</p><p class="atekst">{tekst}</p></div>')


def vel_kaarten():
    h = sch.mist()
    h += f'<p class="abs disp" style="{st(40, 24)}font-size:26px;color:#f0c676">Vijf kaartsoorten</p>'
    soorten = [("k-monster rood", "Monster", "🧌", "rode inkt · klauwkrassen", 2),
               ("k-actie", "Actie", "⚔️", "bruine inkt · kale rand", 1),
               ("k-spreuk blauw", "Spreuk", "❄️", "blauwe dubbele rand · runenregel", 3),
               ("k-talent", "Talent", "🔥", "goud · dubbele rand · hoekpunten", 6),
               ("k-voorwerp", "Voorwerp", "🧪", "dunne dubbele lijn · klein", 5)]
    for i, (c, n, ico, uitleg, sl) in enumerate(soorten):
        x = 40 + i * 245
        h += kaart(x + 20, 70, c, n, ico, "", sl, 170, 230)
        h += f'<p style="{LABEL};{st(x, 310, 210)}">{uitleg}</p>'
    h += f'<p class="abs disp" style="{st(40, 380)}font-size:26px;color:#f0c676">Zes slijtage-sjablonen</p>'
    h += f'<p class="abs" style="{st(360, 386, 880)}font-size:17px;color:#b8b1a5">vast per kaart gekozen uit zijn naam · × 3 rafelranden = 18 gezichten zonder één eigen beeld</p>'
    namen = ["schoon", "koffiekring", "verbrande onderrand", "afgescheurde hoek", "waslek", "inktvlek"]
    for i, n in enumerate(namen):
        x = 40 + i * 205
        rr = ["", "r2", "r3"][i % 3]
        h += kaart(x + 15, 430, "k-actie", "Aanvallen", "⚔️", "1 schade", i + 1, 150, 210, rr)
        h += f'<p style="{LABEL};{st(x, 652, 180)}">{i + 1}. {n}</p>'
    return h


# ============================================================ vel 2: bouwstenen
def vel_bouwstenen():
    h = sch.mist()

    def lab(x, y, w, t):
        return f'<p style="{LABEL};{st(x, y, w)}">{t}</p>'
    h += f'<p class="abs disp" style="{st(40, 20)}font-size:26px;color:#f0c676">Bouwstenen</p>'
    # rij 1: omlijstingen
    h += f'<div class="lijst" style="{st(40, 74, 200, 120)}"></div>' + lab(40, 200, 200, "omlijsting")
    h += f'<div class="lijst goud" style="{st(270, 74, 200, 120)}"></div>' + lab(270, 200, 200, "goud: gekozen")
    h += f'<div class="lijst rood" style="{st(500, 74, 200, 120)}"></div>' + lab(500, 200, 200, "rood: monster")
    h += f'<div class="onderbalk" style="left:730px;right:auto;width:510px;top:74px;height:100px"><p class="t">Vuur</p><p class="r">2 schade aan één vijand</p></div>' + lab(730, 200, 510, "onderbalk: wat je gekozen hebt")
    # rij 2: knoppen
    y = 250
    h += f'<div class="goudknop" style="{st(40, y, 200, 72)}font-size:22px">Beurt klaar</div>' + lab(40, y + 82, 200, "goudknop (één per scherm)")
    h += f'<div class="lijst zk" style="{st(270, y + 6)}">🎒 Rugzak <b>5/8</b></div>' + lab(270, y + 82, 190, "knop")
    h += f'<div class="lijst rond ik" style="{st(490, y + 8)}">📜</div>' + lab(460, y + 82, 120, "icoonknop")
    h += f'<div class="lijnknop" style="{st(590, y + 8, 140, 56)}">Niemand</div>' + lab(590, y + 82, 140, "stille knop")
    h += f'<div class="lijst tab" style="left:760px;top:{y}px">⭐</div><div class="lijst tab open goud" style="left:836px;top:{y}px">🎒</div>' + lab(750, y + 82, 180, "tab · open tab")
    h += f'<p class="abs" style="{st(960, y + 14)}"><span class="chip aan">gewoon</span><span class="chip">sterk</span></p>' + lab(960, y + 82, 250, "keuzechip")
    # rij 3: tellers en toestand
    y = 380
    h += f'<p class="abs pm" style="{st(40, y)}color:#ebe6dc"><span style="border-color:#8a8073;color:#ebe6dc">−</span>6<span style="border-color:#8a8073;color:#ebe6dc">+</span></p>' + lab(40, y + 70, 190, "teller")
    h += f'<div class="lijst" style="{st(260, y, 240, 50)}padding:12px 16px">{harten(4, 5)}</div>' + lab(260, y + 70, 240, "hartjesrij")
    h += f'<p class="abs held" style="{st(530, y + 10)}position:absolute"><span class="med r" style="font-size:18px">🔥 2</span><span class="med" style="font-size:18px">❄ 1</span></p>' + lab(520, y + 70, 160, "medaillon (effect)")
    h += f'<span class="intentie" style="position:absolute;left:790px;top:{y + 12}px;transform:none">⚔ 3 · naast</span>' + lab(740, y + 70, 220, "intentiebordje")
    h += f'<p class="abs volg" style="{st(990, y)}"><i class="nu">🧙</i><i>🦉</i><i class="m">🧌</i></p>' + lab(980, y + 70, 220, "beurtvolgorde")
    # rij 4: momenten
    y = 520
    h += f'<div class="lijst" style="{st(40, y, 260, 60)}padding:20px 18px"><div class="inkt"><i style="width:70%"></i></div></div>' + lab(40, y + 72, 260, "voortgang (XP)")
    h += f'<div class="leeg" style="{st(330, y, 120, 60)}font-size:16px">+</div>' + lab(320, y + 72, 140, "lege plek")
    h += f'<div class="stempel" style="{st(490, y - 20, 110, 110)}font-size:17px">Verslagen</div>' + lab(470, y + 98, 150, "zegel")
    h += f'<div class="banner" style="left:640px;right:40px;top:{y}px;height:70px;font-size:28px;background:linear-gradient(90deg,transparent,rgba(30,22,8,.95) 20%,rgba(30,22,8,.95) 80%,transparent);border-top:2px solid #cfa95e;border-bottom:2px solid #cfa95e;color:#f0c676">🦉 Uil is aan de beurt</div>' + lab(640, y + 82, 600, "band (goud of rood)")
    h += f'<div class="zwevend" style="{st(60, 660)}font-size:38px">−2 ♥</div>' + lab(40, 716, 160, "zwevend getal")
    h += f'<div class="portret" style="position:absolute;{st(270, 640, 90, 112)}font-size:50px;border-radius:45px 45px 8px 8px">🧙</div>' + lab(240, 758, 150, "portret")
    h += f'<p class="abs" style="{st(420, 660, 820)}font-size:17px;color:#b8b1a5;line-height:1.5">Plus de doelwitlijn, de d20 en het camerakader (zie de schermen). '
    h += 'Meer is er niet: elk scherm is een schikking van deze bouwstenen, de kaarten en de grimoire.</p>'
    return h


# ============================================================ vel 3+: grimoire
RUNEN = "ᚠᚢᚦᚨᚱᚲ · ᚷᚹᚺᚾᛁᛃ · ᛇᛈᛉᛊᛏ · ᛒᛖᛗᛚᛜ · ᛞᛟᚠᚢᚦ"

GLYPH = {
    # ijs
    "vorst": "M0,-30 L0,30 M-26,-15 L26,15 M-26,15 L26,-15 M0,-20 L-6,-26 M0,-20 L6,-26 M0,20 L-6,26 M0,20 L6,26 M17,-10 L24,-6 M-17,10 L-24,6",
    "ijspijl": "M-14,-24 L14,-24 L0,30 Z M-5,-24 L0,8",
    "ijsmuur": "M-28,-18 h56 v36 h-56 Z M-28,0 h56 M-8,-18 v18 M14,0 v18 M-16,0 v18",
    "bevriezen": "M0,-22 A22,22 0 1,1 -0.1,-22 M0,-8 A8,8 0 1,1 -0.1,-8 M0,-8 L0,-22 M7,4 L19,11 M-7,4 L-19,11",
    "hagel": "M-16,-24 L-22,-8 M4,-26 L-2,-10 M20,-20 L14,-4 M-18,4 a4,4 0 1,0 0.1,0 M0,2 a4,4 0 1,0 0.1,0 M16,8 a4,4 0 1,0 0.1,0 M-8,20 a4,4 0 1,0 0.1,0 M10,24 a4,4 0 1,0 0.1,0",
    "spiraal": "M0,0 C10,-10 20,0 12,12 C0,24 -20,10 -18,-6 C-14,-24 14,-30 26,-14",
    # lucht
    "wind": "M-28,-12 C-10,-22 10,-2 28,-12 M-28,2 C-10,-8 10,12 28,2 M-28,16 C-10,6 10,26 28,16",
    "bliksem": "M6,-30 L-12,2 L2,2 L-8,30 L16,-6 L2,-6 Z",
    "vliegen": "M-26,10 C-20,-20 10,-28 28,-22 C14,-14 10,-6 18,0 C6,0 0,6 6,12 C-6,12 -16,14 -26,10 Z M-18,6 C-8,-6 6,-14 20,-18",
    "wolk": "M-24,10 C-34,10 -32,-6 -20,-6 C-18,-20 2,-22 6,-10 C14,-20 30,-12 24,0 C34,2 30,14 22,14 Z",
    # aarde
    "steen": "M-24,12 L-16,-14 L6,-22 L24,-8 L22,14 L0,22 Z M-16,-14 L0,0 L24,-8 M0,0 L0,22",
    "wortels": "M0,-26 L0,0 M0,0 C-4,10 -16,12 -22,24 M0,0 C2,12 -2,18 0,28 M0,0 C6,8 16,10 22,22 M0,-26 C-8,-26 -14,-20 -12,-14 C-6,-16 -2,-20 0,-26",
    "groei": "M0,28 L0,-6 M0,-6 C-20,-8 -24,-26 -6,-28 C-2,-20 -2,-12 0,-6 M0,4 C14,0 22,-14 12,-22 C6,-14 2,-6 0,4",
    "aardbeving": "M-30,0 L-18,-8 L-10,8 L0,-12 L8,6 L18,-6 L30,4 M-30,18 h60",
    "berg": "M-30,24 L-8,-20 L4,0 L12,-10 L30,24 Z M-14,-8 L-8,-20 L-2,-8",
    # zelf gemaakt
    "kikker": "M-30,16 C-30,-2 -20,-6 -16,-6 C-10,-6 -6,-2 0,-2 C6,-2 10,-6 16,-6 C20,-6 30,-2 30,16 Z M-24,-6 a8,8 0 1,1 16,0 M8,-6 a8,8 0 1,1 16,0 M-17,-8 a1.5,1.5 0 1,0 0.1,0 M15,-8 a1.5,1.5 0 1,0 0.1,0 M-14,6 C-6,12 6,12 14,6 M-30,16 l-6,8 M30,16 l6,8",
}

# vorm van de sigil-omlijsting per school
def sigilrand(vorm, kleur):
    if vorm == "zeshoek":
        p = " ".join(f"{46 * math.cos(math.radians(a)):.1f},{46 * math.sin(math.radians(a)):.1f}" for a in range(30, 390, 60))
        q = " ".join(f"{38 * math.cos(math.radians(a)):.1f},{38 * math.sin(math.radians(a)):.1f}" for a in range(30, 390, 60))
        return f'<polygon points="{p}" fill="none" stroke="{kleur}" stroke-width="2.4"/><polygon points="{q}" fill="none" stroke="{kleur}" stroke-width="1" stroke-dasharray="3 4"/>'
    if vorm == "open":
        return (f'<path d="M-30,-36 A46,46 0 1,0 30,-36" fill="none" stroke="{kleur}" stroke-width="2.4"/>'
                f'<path d="M-22,-30 A38,38 0 1,0 22,-30" fill="none" stroke="{kleur}" stroke-width="1" stroke-dasharray="3 4"/>')
    if vorm == "steen":
        return (f'<path d="M-44,-40 L40,-46 L48,38 L-40,46 Z" fill="rgba(90,70,40,.08)" stroke="{kleur}" stroke-width="2.4" stroke-linejoin="round"/>'
                f'<path d="M-36,-32 L32,-37 L39,30 L-32,37 Z" fill="none" stroke="{kleur}" stroke-width="1" stroke-dasharray="3 4"/>')
    if vorm == "schets":
        return (f'<path d="M2,-46 C30,-46 48,-24 46,2 C44,30 22,47 -3,46 C-30,44 -47,22 -45,-4 C-43,-28 -24,-47 4,-45" fill="none" stroke="{kleur}" stroke-width="2"/>'
                f'<path d="M-2,-43 C26,-44 44,-20 43,4 C41,28 20,44 -4,43" fill="none" stroke="{kleur}" stroke-width="1" opacity=".6"/>')
    return (f'<circle r="46" fill="none" stroke="{kleur}" stroke-width="2.4"/>'
            f'<circle r="38" fill="none" stroke="{kleur}" stroke-width="1" stroke-dasharray="3 4"/>')


def sigil(x, y, naam, glyph, inkt, vorm, niveau=None, gekozen=False, gloed="#f0c676"):
    vaag = niveau is not None
    g = (f'<g transform="translate({x},{y})" opacity="{0.28 if vaag else 1}">'
         + (f'<circle r="54" fill="{gloed}" opacity=".35" filter="url(#zacht)"/>' if gekozen else "")
         + sigilrand(vorm, inkt)
         + (f'<path d="{GLYPH[glyph]}" fill="none" stroke="{inkt}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' if glyph else
            f'<text y="12" text-anchor="middle" font-size="34" fill="{inkt}">+</text>')
         + f'<text y="76" text-anchor="middle" font-family="Segoe UI Historic" font-size="13" letter-spacing="3" fill="{inkt}" opacity=".8">{RUNEN[(len(naam) * 3) % 20:(len(naam) * 3) % 20 + 5]}</text>'
         + f'<text y="100" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="21" fill="{inkt}">{naam if not vaag else "niveau " + str(niveau)}</text></g>')
    return g


def midden_ijs(c):
    s = f'<circle cx="545" cy="300" r="232" fill="none" stroke="{c}" stroke-width="2.5"/><circle cx="545" cy="300" r="196" fill="none" stroke="{c}" stroke-width="1.2"/>'
    for a in range(0, 360, 60):
        r = math.radians(a)
        x1, y1, x2, y2 = 545 + 70 * math.cos(r), 300 + 70 * math.sin(r), 545 + 196 * math.cos(r), 300 + 196 * math.sin(r)
        s += f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{c}" stroke-width="1.6"/>'
        for d in (110, 150):
            bx, by = 545 + d * math.cos(r), 300 + d * math.sin(r)
            for s2 in (-1, 1):
                r2 = r + s2 * math.radians(35)
                s += f'<line x1="{bx:.0f}" y1="{by:.0f}" x2="{bx + 26 * math.cos(r2):.0f}" y2="{by + 26 * math.sin(r2):.0f}" stroke="{c}" stroke-width="1.2"/>'
    s += f'<circle cx="545" cy="300" r="70" fill="none" stroke="{c}" stroke-width="2"/>'
    return s


def midden_lucht(c):
    s = ""
    for r, d in ((232, "14 10"), (200, "40 12 6 12"), (168, "")):
        s += f'<circle cx="545" cy="300" r="{r}" fill="none" stroke="{c}" stroke-width="{2.4 if r == 232 else 1.2}" stroke-dasharray="{d}"/>'
    pts = []
    for i in range(0, 200):
        t = i / 199 * 3.2 * math.pi
        r = 18 + t * 15
        pts.append(f"{545 + r * math.cos(t - 1.2):.1f},{300 + r * math.sin(t - 1.2):.1f}")
    s += f'<polyline points="{" ".join(pts)}" fill="none" stroke="{c}" stroke-width="1.6" opacity=".8"/>'
    return s


def midden_aarde(c):
    s = (f'<circle cx="545" cy="300" r="232" fill="none" stroke="{c}" stroke-width="2.5"/>'
         f'<rect x="381" y="136" width="328" height="328" fill="none" stroke="{c}" stroke-width="1.6"/>'
         f'<rect x="415" y="170" width="260" height="260" fill="none" stroke="{c}" stroke-width="1"/>'
         f'<circle cx="545" cy="300" r="100" fill="none" stroke="{c}" stroke-width="2"/>')
    for d in ("M545,532 C540,560 520,575 500,600", "M545,532 C552,566 575,580 600,604", "M545,532 C545,570 548,590 546,620",
              "M330,330 C300,350 280,380 250,390", "M760,330 C792,348 812,376 842,388"):
        s += f'<path d="{d}" fill="none" stroke="{c}" stroke-width="1.4" opacity=".7"/>'
    return s


def midden_zelf(c):
    return (f'<path d="M548,66 C680,64 782,170 778,302 C774,430 668,536 540,534 C410,530 310,428 314,298 C318,170 418,70 552,70" fill="none" stroke="{c}" stroke-width="2.2"/>'
            f'<path d="M540,74 C670,74 770,176 768,300" fill="none" stroke="{c}" stroke-width="1" opacity=".5"/>'
            f'<circle cx="545" cy="300" r="100" fill="none" stroke="{c}" stroke-width="1.4" stroke-dasharray="6 6"/>')


SCHOLEN = {
    "IJs": dict(papier=("#ebe2cd", "#d8ccb0"), inkt="#2c4a6e", gloed="#bfe1ff", vorm="zeshoek", midden=midden_ijs,
                embleem="vorst", schik=[(250, 130), (840, 130), (150, 370), (940, 370), (330, 480), (760, 480)],
                spreuken=[("IJs", "bevriezen", None), ("IJspijl", "ijspijl", None), ("IJsmuur", "ijsmuur", None),
                          ("Hagel", "hagel", None), ("Vorst", "vorst", None), ("Sneeuwstorm", "spiraal", 6)],
                sporen="ijs", idee="zeshoekige sigils · zes spaken met ijstakjes · koele inkt · rijp in de hoeken"),
    "Lucht": dict(papier=("#efe5c8", "#dccfa8"), inkt="#2f5f5a", gloed="#d8fff4", vorm="open", midden=midden_lucht,
                  embleem="wind", schik=[(300, 110), (860, 140), (930, 420), (140, 290), (290, 480)],
                  spreuken=[("Wind", "wind", None), ("Bliksem", "bliksem", None), ("Vliegen", "vliegen", None),
                            ("Wolk", "wolk", None), ("Storm", "spiraal", 7)],
                  sporen="lucht", idee="open cirkels · spiraal in het midden · sigils schuin langs de spiraal · veer in de kantlijn"),
    "Aarde": dict(papier=("#ddcca2", "#c3ad7e"), inkt="#4a4a22", gloed="#e6f0b0", vorm="steen", midden=midden_aarde,
                  embleem="groei", schik=[(170, 150), (920, 150), (170, 440), (920, 440)],
                  spreuken=[("Steen", "steen", None), ("Wortels", "wortels", None), ("Groei", "groei", None), ("Berg", "berg", 5)],
                  sporen="aarde", idee="stenen tabletten · vierkant in de cirkel · wortels lopen het blad af · aardevlekken"),
    "Zelf gemaakt": dict(papier=("#f1e9d4", "#e2d6b8"), inkt="#4a4744", gloed="#fff2c0", vorm="schets", midden=midden_zelf,
                         embleem=None, schik=[(250, 170), (840, 170), (250, 430), (840, 430)],
                         spreuken=[("Kikkerspreuk", "kikker", None), ("nieuwe spreuk", None, None), ("nieuwe spreuk", None, None), ("nieuwe spreuk", None, None)],
                         sporen="zelf", idee="ingeplakt vel met plakband · potlood · scheve cirkel · lege plekken voor nieuwe spreuken"),
}


def sporen(soort, c):
    if soort == "ijs":
        s = ""
        for (x, y, sx, sy) in ((30, 30, 1, 1), (1060, 30, -1, 1), (30, 602, 1, -1), (1060, 602, -1, -1)):
            for k in range(5):
                a = math.radians(10 + k * 18)
                s += f'<line x1="{x}" y1="{y}" x2="{x + sx * 70 * math.cos(a):.0f}" y2="{y + sy * 70 * math.sin(a):.0f}" stroke="#ffffff" stroke-width="1.2" opacity=".55"/>'
        return s + '<circle cx="1022" cy="250" r="30" fill="none" stroke="rgba(90,70,40,.3)" stroke-width="4"/>'
    if soort == "lucht":
        return ('<path d="M1000,560 C1010,500 1040,460 1060,430 M1000,560 C990,540 990,520 1000,500 M1006,540 C1020,520 1030,500 1046,480 M1003,520 C995,505 996,490 1004,478" fill="none" stroke="#2f5f5a" stroke-width="1.4" opacity=".6"/>'
                '')
    if soort == "aarde":
        return ('<ellipse cx="80" cy="560" rx="50" ry="22" fill="rgba(80,55,20,.25)"/><ellipse cx="1000" cy="80" rx="36" ry="16" fill="rgba(80,55,20,.2)"/>'
                '<path d="M960,560 C990,540 1020,550 1030,580 C1000,590 975,585 960,560 Z M960,560 L1030,580" fill="none" stroke="#4a4a22" stroke-width="1.3" opacity=".6"/>')
    if soort == "zelf":
        return ('<rect x="70" y="18" width="90" height="30" fill="rgba(240,235,200,.55)" stroke="rgba(150,140,100,.4)" transform="rotate(-8 115 33)"/>'
                '<rect x="930" y="584" width="90" height="30" fill="rgba(240,235,200,.55)" stroke="rgba(150,140,100,.4)" transform="rotate(6 975 599)"/>'
                '<g stroke="#4a4744" stroke-width="1.4" fill="none" opacity=".55"><circle cx="980" cy="80" r="16"/><path d="M980,52 v-10 M980,108 v10 M952,80 h-10 M1008,80 h10 M960,60 l-7,-7 M1000,60 l7,-7 M960,100 l-7,7 M1000,100 l7,7"/></g>')
    return ""


def blad(naam, d):
    c = d["inkt"]
    p1, p2 = d["papier"]
    i = naam.replace(" ", "")
    defs = (f'<defs><radialGradient id="pap{i}" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="{p1}"/><stop offset=".75" stop-color="{p2}"/><stop offset="1" stop-color="#9c8458"/></radialGradient>'
            f'<filter id="rnd{i}"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="{len(naam) * 7}"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>'
            f'<filter id="zacht"><feGaussianBlur stdDeviation="8"/></filter>'
            f'<path id="ring{i}" d="M545,300 m-214,0 a214,214 0 1,1 428,0 a214,214 0 1,1 -428,0"/></defs>')
    s = f'<svg viewBox="0 0 1090 632" width="1090" height="632" xmlns="http://www.w3.org/2000/svg">{defs}'
    s += f'<rect x="4" y="4" width="1082" height="624" fill="url(#pap{i})" filter="url(#rnd{i})"/>'
    s += sporen(d["sporen"], c)
    s += d["midden"](c)
    if naam != "Zelf gemaakt":
        s += f'<text font-family="Segoe UI Historic" font-size="20" letter-spacing="6" fill="{c}"><textPath href="#ring{i}">{RUNEN} · {RUNEN}</textPath></text>'
    if d["embleem"]:
        s += f'<circle cx="545" cy="300" r="60" fill="{d["gloed"]}" opacity=".5" filter="url(#zacht)"/>'
        s += f'<path transform="translate(545,300) scale(1.9)" d="{GLYPH[d["embleem"]]}" fill="none" stroke="{c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
    else:
        s += f'<text x="545" y="292" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="26" fill="{c}">Ons eigen</text><text x="545" y="324" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="26" fill="{c}">spreukenboek</text>'
    for k, ((x, y), (n, g, niv)) in enumerate(zip(d["schik"], d["spreuken"])):
        s += sigil(x, y, n, g, c, d["vorm"], niv, gekozen=(k == 0), gloed=d["gloed"])
    return s + "</svg>"


def vel_grimoire(naam):
    d = SCHOLEN[naam]
    tabs = ["🔥", "❄️", "🌀", "🌱", "🪶"]
    open_i = {"IJs": 1, "Lucht": 2, "Aarde": 3, "Zelf gemaakt": 4}[naam]
    t = ""
    for k, ico in enumerate(tabs):
        t += f'<div class="lijst tab{" open goud" if k == open_i else ""}" style="top:{54 + k * 82}px">{ico}</div>'
    return (f'<div class="abs" style="inset:0;background:radial-gradient(ellipse at 50% 40%,#3a2418 0%,#1e130d 75%)"></div>'
            f'<div class="abs" style="left:34px;top:26px;filter:drop-shadow(0 12px 20px rgba(0,0,0,.6))">{blad(naam, d)}</div>{t}'
            f'<div class="onderbalk"><p class="t">{naam}</p><p class="r">{d["idee"]}</p><p class="hint">tik twee keer om te spreken</p></div>')


# ============================================================ uitvoer
VELLEN = [
    ("Kaarten", "Eén kaartcomponent, vijf soorten die verschillen in <b>inktrand en versiering</b> (niet in vorm), en zes <b>slijtage-sjablonen</b> die vast per kaart gekozen worden uit de naam. Met drie rafelranden geeft dat 18 gezichten; zo lijkt geen kaart op zijn buurman, zonder één extra beeld.", vel_kaarten),
    ("Bouwstenen", "Alles wat geen kaart of grimoire is, bestaat uit deze stukken. <b>Goud</b> betekent gekozen of aan de beurt, <b>rood</b> monster. Elk scherm in <b>schermen.html</b> is een schikking hiervan.", vel_bouwstenen),
] + [(f"Grimoire: {n}", f"Zelfde generator als Vuur, alleen andere data: <b>{SCHOLEN[n]['idee']}</b>. Niet geleerde spreuken staan vaag met hun niveau. Geen religieuze tekens.", (lambda n=n: vel_grimoire(n))) for n in SCHOLEN]


def main():
    uit = HIER / "elementen.html"
    uit.write_text(sch.pagina(VELLEN), encoding="utf-8")
    print("geschreven:", uit, "-", len(VELLEN), "vellen")
    if "--delen" in sys.argv:
        map_ = Path(sys.argv[sys.argv.index("--delen") + 1])
        (map_ / "el1.html").write_text(sch.pagina(VELLEN[:3]), encoding="utf-8")
        (map_ / "el2.html").write_text(sch.pagina(VELLEN[3:]), encoding="utf-8")


if __name__ == "__main__":
    main()
