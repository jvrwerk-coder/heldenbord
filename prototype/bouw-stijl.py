"""Bouwt prototype/stijl.html: drie stijlvoorstellen op dezelfde kaartentafel (variant C).

Alleen de stijl verschilt; indeling en inhoud zijn gelijk, zodat je stijl met stijl vergelijkt.
Het laatste vel zet de specificaties naast elkaar, met contrast volgens WCAG.

Gebruik:  python bouw-stijl.py   (schrijft stijl.html naast dit script)
"""
from pathlib import Path

# ---------- stijlen ----------
# Elke stijl: paletrollen + letters + vorm. De tekstletter is in alle drie gelijk
# (lees-laag); alleen de displayletter wisselt (thema-laag), zoals de stijlstudie aanraadt.
TEKSTLETTER = "Alegreya Sans"

# Mist: twee lagen fractale ruis (SVG feTurbulence, naadloos tegelbaar via stitchTiles) die traag
# over een bijna zwarte ondergrond drijven. Ze bewegen alleen met transform (goedkoop voor de GPU);
# de ruis zelf wordt één keer getekend. Bij "minder beweging" op de tablet staat de mist stil.
def _mist(freq, seed, kleur, alpha):
    svg = (f"<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='800'>"
           f"<filter id='m' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='{freq}' numOctaves='5' seed='{seed}' stitchTiles='stitch'/>"
           f"<feColorMatrix values='0 0 0 0 {kleur[0]} 0 0 0 0 {kleur[1]} 0 0 0 0 {kleur[2]} 0 0 0 {alpha} -{alpha*0.42:.3f}'/></filter>"
           f"<rect width='100%' height='100%' filter='url(%23m)'/></svg>")
    return "url(\"data:image/svg+xml;utf8," + svg + "\")"


MIST_CSS = f"""
.mist{{position:absolute;left:0;top:0;width:2560px;height:1600px;pointer-events:none;background-repeat:repeat;background-size:1280px 800px}}
.mist.m1{{background-image:{_mist("0.0022 0.0042", 7, (0.50, 0.50, 0.49), 0.55)};animation:drijf1 260s linear infinite, golf1 47s ease-in-out infinite alternate}}
.mist.m2{{background-image:{_mist("0.006 0.011", 3, (0.42, 0.42, 0.45), 0.32)};animation:drijf2 170s linear infinite, golf2 31s ease-in-out infinite alternate;mix-blend-mode:screen}}
.mistrand{{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 85% 70% at 50% 45%, transparent 30%, rgba(0,0,0,.72) 100%)}}
@keyframes drijf1{{from{{translate:0 0}}to{{translate:-1280px 0}}}}
@keyframes drijf2{{from{{translate:-1280px -800px}}to{{translate:0 -800px}}}}
@keyframes golf1{{from{{transform:translateY(-40px) scale(1)}}to{{transform:translateY(30px) scale(1.06)}}}}
@keyframes golf2{{from{{transform:translateY(25px)}}to{{transform:translateY(-35px)}}}}
@media (prefers-reduced-motion: reduce){{.mist{{animation:none}}}}
"""
MIST = "linear-gradient(180deg, #151516 0%, #0f0f10 55%, #0a0a0b 100%)"


# Oud perkament voor kaarten: vlekkerige vezel (ruis), donkere vlekken, verbrande randen (inset-schaduw),
# en gerafelde kanten (feDisplacementMap). Het perkament zit in een ::before achter de inhoud, zodat
# alleen de kaart rafelt en de tekst scherp blijft.
def _perk(freq, seed, kleur, alpha, sub):
    svg = (f"<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'>"
           f"<filter id='p' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='{freq}' numOctaves='4' seed='{seed}' stitchTiles='stitch'/>"
           f"<feColorMatrix values='0 0 0 0 {kleur[0]} 0 0 0 0 {kleur[1]} 0 0 0 0 {kleur[2]} 0 0 0 {alpha} -{sub}'/></filter>"
           f"<rect width='100%' height='100%' filter='url(%23p)'/></svg>")
    return "url(\"data:image/svg+xml;utf8," + svg + "\")"


PERK_CSS = f"""
.perkament .kaart:not(.plus){{position:relative;isolation:isolate;background:transparent;box-shadow:none;border-radius:3px}}
.perkament .kaart:not(.plus)::before{{content:'';position:absolute;inset:-3px;z-index:-1;border-radius:4px;
  background:{_perk("0.035", 11, (0.36, 0.24, 0.12), 1.3, 0.45)} 0 0/300px 300px,
             {_perk("0.6", 5, (0.30, 0.22, 0.12), 0.9, 0.35)} 0 0/300px 300px,
             radial-gradient(ellipse 120% 100% at 40% 35%, #d2bb8c 0%, #c4ab7c 45%, #a88d5c 100%);
  box-shadow:inset 0 0 14px 2px rgba(70,35,10,.75), inset 0 0 40px rgba(90,55,20,.35);
  filter:url(#rafel) drop-shadow(0 10px 14px rgba(0,0,0,.7))}}
.perkament .kaart:not(.plus){{border-color:transparent!important}}
.perkament .kaart:not(.plus)::after{{content:'';position:absolute;inset:6px;z-index:-1;border:2px solid var(--rand,rgba(60,35,15,.55));border-radius:2px;filter:url(#rafel);opacity:.85}}
.perkament .kaart.monster{{--rand:var(--mrand)}}
.perkament .kaart.actie.magisch{{--rand:var(--magie)}}
.perkament .kaart.actie.gekozen{{--rand:#8a5a12}}
.perkament .kaart.actie.gekozen::after{{border-width:3px}}
.perkament .kaart.actie.gekozen::before{{filter:url(#rafel) drop-shadow(0 0 10px rgba(255,200,90,.75)) drop-shadow(0 10px 14px rgba(0,0,0,.7))}}
.perkament .kaart.actie:nth-child(2)::before{{filter:url(#rafel2) drop-shadow(0 10px 14px rgba(0,0,0,.7))}}
.perkament .kaart.actie:nth-child(4)::before{{filter:url(#rafel2) drop-shadow(0 10px 14px rgba(0,0,0,.7))}}
.perkament .beeld{{background:rgba(70,40,15,.22);box-shadow:inset 0 0 12px rgba(50,25,5,.5)}}
.perkament .rondje,.perkament .klein-p{{background:{_perk("0.035", 11, (0.36, 0.24, 0.12), 1.3, 0.45)} 0 0/300px 300px, #bfa676;color:var(--k-tekst);box-shadow:inset 0 0 10px rgba(70,35,10,.6), 0 6px 14px rgba(0,0,0,.6);border-color:#5a4026}}
.perkament .klein-p b,.perkament .zij b{{color:#5c2a10}}
.perkament .klein-p{{color:var(--k-zacht)}}
.perkament .med{{border-color:var(--magie)}}
.perkament .intentie{{z-index:2}}
.perkament .anaam{{font-size:20px}}
"""
RAFEL_SVG = ("<svg width='0' height='0' style='position:absolute'>"
             "<filter id='rafel' x='-5%' y='-5%' width='110%' height='110%'><feTurbulence type='fractalNoise' baseFrequency='0.045' numOctaves='3' seed='4'/>"
             "<feDisplacementMap in='SourceGraphic' scale='7' xChannelSelector='R' yChannelSelector='G'/></filter>"
             "<filter id='rafel2' x='-5%' y='-5%' width='110%' height='110%'><feTurbulence type='fractalNoise' baseFrequency='0.05' numOctaves='3' seed='9'/>"
             "<feDisplacementMap in='SourceGraphic' scale='8' xChannelSelector='G' yChannelSelector='R'/></filter></svg>")

STIJLEN = [
    dict(
        id="nevel", naam="Nevel",
        idee="Donkere mistwolk als ondergrond, trage nevel, donkerder naar de randen. De kaarten zijn oud, beschadigd perkament zoals in de MM7-grimoire: vlekken, verbrande randen, gerafelde kanten.",
        licht="Gemengd: bijna zwarte nevel (L* 5 tot 12), perkamenten kaarten (L* 71). De mist drijft traag en golft.",
        display="Cinzel",
        bg=MIST,
        rol=dict(achter="#121213", vlak="#c4ab7c", lijn="#8a8073", tekst="#ebe6dc", zacht="#b8b1a5",
                 accent="#cfa95e", monster="#8a2a1a", monsterrand="#9a2e1c", magie="#24406b", hart="#8a2a1a"),
        kaart_achter="#c4ab7c", kaart_tekst="#24170c", kaart_zacht="#4e3a24",
        perkament=True,
        straal=12, schaduw="0 14px 28px rgba(0,0,0,.6), 0 2px 0 rgba(0,0,0,.25)", lijndikte=1.5,
        kaartknoppen=True,
    ),
    dict(
        id="lantaarntafel", naam="Lantaarntafel",
        idee="Kruising: de rustige, warme grijze ondergrond van Lantaarnlicht, met de lichte kaarten van Speltafel. Geen hout; het materiaal zit alleen in de kaarten. Kaarten bot-wit in plaats van geel perkament.",
        licht="Gemengd: warm grijze ondergrond (L* 13), lichte kaarten (L* 92). Zelfde sprong als Speltafel, minder bruin.",
        display="Cinzel",
        bg="radial-gradient(ellipse 120% 90% at 50% 0%, #34302b 0%, #24211e 55%, #1b1917 100%)",
        rol=dict(achter="#24211e", vlak="#efe9dc", lijn="#8c7b63", tekst="#ece4d4", zacht="#b8ad9b",
                 accent="#c9a35f", monster="#a3372b", monsterrand="#b0402f", magie="#2e5c96", hart="#a3372b"),
        kaart_achter="#efe9dc", kaart_tekst="#29231d", kaart_zacht="#665a4a",
        straal=12, schaduw="0 12px 24px rgba(0,0,0,.5), 0 2px 0 rgba(0,0,0,.2)", lijndikte=1.5,
        kaartknoppen=True,
    ),
    dict(
        id="speelmat", naam="Speelmat",
        idee="Kruising, iets koeler: een donkere grafietgrijze speelmat met een fijne vilt-korrel, lichte kaarten erop, en goud alleen voor wie aan de beurt is. Het minst bruin van allemaal.",
        licht="Gemengd: grafiet (L* 12), lichte kaarten (L* 92).",
        display="Cinzel",
        bg="radial-gradient(rgba(255,255,255,.035) 1px, transparent 1.2px) 0 0/7px 7px, radial-gradient(ellipse 120% 90% at 50% 0%, #313130 0%, #222221 60%, #191918 100%)",
        rol=dict(achter="#222221", vlak="#efeae0", lijn="#857a6a", tekst="#ebe6dc", zacht="#b3ab9d",
                 accent="#cfa95e", monster="#a3372b", monsterrand="#b0402f", magie="#2e5c96", hart="#a3372b"),
        kaart_achter="#efeae0", kaart_tekst="#26231f", kaart_zacht="#625a4e",
        straal=12, schaduw="0 12px 24px rgba(0,0,0,.55), 0 2px 0 rgba(0,0,0,.2)", lijndikte=1.5,
        kaartknoppen=True,
    ),
    dict(
        id="lantaarn", naam="Lantaarnlicht",
        idee="De huidige richting, naar MM7 en Morrowind: warm donkergrijs, dunne lichtbruine lijnen, perkamentkleurige tekst, veel lucht. Rood alleen voor monsters en de beurt.",
        licht="Donker (L* 14). Rustig in een schemerige kamer; spiegelt wel meer onder een lamp.",
        display="Cinzel",
        bg="radial-gradient(ellipse 120% 90% at 50% 0%, #2f2924 0%, #1f1b18 70%)",
        rol=dict(achter="#24201c", vlak="#332d27", lijn="#8a7458", tekst="#ece2cf", zacht="#b9ab92",
                 accent="#c9a35f", monster="#e07a6c", monsterrand="#d8604f", magie="#7aa8dc", hart="#e07a6c"),
        kaart_achter="#332d27", kaart_tekst="#ece2cf", kaart_zacht="#b9ab92",
        straal=10, schaduw="0 10px 24px rgba(0,0,0,.45)", lijndikte=1.5,
    ),
    dict(
        id="tafel", naam="Speltafel",
        idee="Het materiaal van de tafel zelf: donker notenhout als ondergrond, en alles wat je aanraakt is een lichte kaart van perkament, zoals echte speelkaarten en tegels.",
        licht="Gemengd: donkere tafel (L* 12), lichte kaarten (L* 90). Hoogste contrast op de kaarten; de kaarten springen eruit.",
        display="Alegreya SC",
        bg="repeating-linear-gradient(90deg, rgba(0,0,0,.10) 0 2px, transparent 2px 23px), repeating-linear-gradient(90deg, rgba(255,220,170,.04) 0 1px, transparent 1px 57px), linear-gradient(180deg, #33231a 0%, #24180f 100%)",
        rol=dict(achter="#2a1c12", vlak="#efe3c6", lijn="#6b4a2c", tekst="#efe3c6", zacht="#cdb894",
                 accent="#d9a84e", monster="#a3372b", monsterrand="#a3372b", magie="#2e5c96", hart="#a3372b"),
        kaart_achter="#efe3c6", kaart_tekst="#2b2016", kaart_zacht="#6b5640",
        straal=12, schaduw="0 12px 22px rgba(0,0,0,.55), 0 2px 0 rgba(0,0,0,.25)", lijndikte=1.5,
    ),
    dict(
        id="grimoire", naam="Grimoire-licht",
        idee="Het hele scherm als bladzijde uit de grimoire: perkament met inkt, lakrood voor monsters en inktblauw voor magie. Eén taal met het spreukenboek.",
        licht="Licht (L* 88). Prettig in een verlichte kamer en goed leesbaar van opzij; minder spiegeling dan donker.",
        display="IM Fell English SC",
        bg="radial-gradient(ellipse 110% 90% at 50% 40%, #f1e6c8 0%, #e2d1a8 70%, #c9ad7a 100%)",
        rol=dict(achter="#e9dcbc", vlak="#f3ead2", lijn="#7a5c3a", tekst="#2e2116", zacht="#6b5640",
                 accent="#7a5216", monster="#9a2b18", monsterrand="#9a2b18", magie="#2e4f78", hart="#9a2b18"),
        kaart_achter="#f3ead2", kaart_tekst="#2e2116", kaart_zacht="#6b5640",
        straal=8, schaduw="0 6px 14px rgba(80,50,20,.25)", lijndikte=1.8,
    ),
]

FONTS = ("https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700"
         "&family=Alegreya+SC:wght@500;700&family=IM+Fell+English+SC"
         "&family=Alegreya+Sans:wght@400;500;700&display=swap")


# ---------- contrast (WCAG) ----------
def _lum(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def contrast(a, b):
    la, lb = sorted([_lum(a), _lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


def lster(h):
    y = _lum(h)
    return 116 * (y ** (1 / 3) if y > 0.008856 else 7.787 * y + 16 / 116) - 16


# ---------- één spelscherm ----------
def scherm(s):
    r = s["rol"]
    css = f"""
.t-{s['id']}{{--achter:{r['achter']};--vlak:{r['vlak']};--lijn:{r['lijn']};--tekst:{r['tekst']};--zacht:{r['zacht']};
  --accent:{r['accent']};--monster:{r['monster']};--mrand:{r['monsterrand']};--magie:{r['magie']};--hart:{r['hart']};
  --k-achter:{s['kaart_achter']};--k-tekst:{s['kaart_tekst']};--k-zacht:{s['kaart_zacht']};
  --straal:{s['straal']}px;--schaduw:{s['schaduw']};--lw:{s['lijndikte']}px;--disp:'{s['display']}';background:{s['bg']};}}"""
    html = f"""
<div class="vel t-{s['id']}{' kaartknoppen' if s.get('kaartknoppen') else ''}{' perkament' if s.get('perkament') else ''}">{'<div class="mist m1"></div><div class="mist m2"></div><div class="mistrand"></div>' if s['id']=='nevel' else ''}
  <!-- bovenhelft: monsters -->
  <p class="verteller">“De trol snuift en stampt op je af…”</p>
  <div class="hoek"><span class="rondje">Logboek</span><span class="rondje">Spelleider</span></div>
  <div class="monsters">
    <div class="kaart monster"><span class="intentie">⚔ 3 · naast</span><div class="beeld">Trol</div><p class="naam">Trol 1</p><p class="harten">♥♥♥♥♥♥♥♥ <b>8</b></p><p class="meds"><span class="med">❄ 1</span></p></div>
    <div class="kaart monster"><span class="intentie">🏹 1 · 4 vakjes</span><div class="beeld">IJsheks</div><p class="naam">IJsheks</p><p class="harten">♥♥♥♥♥ <b>5</b></p><p class="meds"></p></div>
    <div class="kaart plus"><span>+</span><small>Foto · Kiezen</small></div>
  </div>
  <!-- middenlijn -->
  <div class="midden">
    <span class="ronde">Ronde 3</span><span class="goud">● 20 goud</span>
    <span class="volg"><i class="nu">Tov</i><i>Uil</i><i>Str</i><i class="m">Trol</i><i class="m">Heks</i></span>
    <span class="rondje klein">Draai</span>
  </div>
  <div class="klaar">Beurt klaar</div>
  <!-- onderhelft: helden -->
  <div class="held">
    <div class="portret">Tovenaar</div>
    <p class="hnaam">Tovenaar <small>niveau 2</small></p>
    <p class="harten">♥♥♥♥<span class="leeg">♥</span> <b>4/5</b> <span class="med">🔥 2</span><span class="med">+1</span></p>
  </div>
  <div class="anderen"><div class="klein-p">Uil<br><b>2/2</b></div><div class="klein-p">Strijder<br><b>7/7</b></div></div>
  <div class="hand">
    <div class="kaart actie" style="transform:rotate(-7deg) translateY(14px)"><span class="ico">⚔</span><p class="anaam">Aanvallen</p><p class="atekst">1 schade, naast je</p></div>
    <div class="kaart actie magisch" style="transform:rotate(-2deg)"><span class="ico">🔥</span><p class="anaam">Vuur</p><p class="atekst">2 schade, 4 vakjes</p></div>
    <div class="kaart actie magisch gekozen" style="transform:rotate(3deg) translateY(-22px)"><span class="ico">❄</span><p class="anaam">IJs</p><p class="atekst">bevriest 2 rondes</p></div>
    <div class="kaart actie magisch" style="transform:rotate(8deg) translateY(14px)"><span class="ico">✚</span><p class="anaam">Genees</p><p class="atekst">+2 hartjes</p></div>
  </div>
  <div class="zij"><span class="rondje groot">Rugzak <b>5/8</b></span><span class="rondje groot">Grimoire</span><span class="rondje groot">Groei</span></div>
  <p class="label">{s['naam']}</p>
</div>"""
    return css, html


BASIS = """
*{box-sizing:border-box}
body{margin:0;background:#111;font-family:'%(tl)s',Arial,sans-serif}
.vel{position:relative;width:1280px;height:800px;overflow:hidden;margin-bottom:24px;color:var(--tekst)}
p{margin:0}
.label{position:absolute;right:16px;bottom:8px;font-family:var(--disp),serif;font-size:18px;color:var(--zacht);opacity:.8}
.verteller{position:absolute;left:32px;top:28px;width:300px;font-size:20px;font-style:italic;color:var(--zacht);line-height:1.35}
.hoek{position:absolute;right:24px;top:20px;display:flex;gap:10px}
.rondje{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:64px;height:56px;padding:0 16px;border:var(--lw) solid var(--lijn);border-radius:28px;font-size:18px;color:var(--tekst);background:color-mix(in srgb,var(--achter) 70%,transparent)}
.rondje.klein{height:48px}
.rondje.groot{width:190px;height:60px;border-radius:14px;justify-content:space-between;font-size:19px}
.kaart{border-radius:var(--straal);box-shadow:var(--schaduw);background:var(--k-achter);color:var(--k-tekst)}
.monsters{position:absolute;left:360px;top:46px;display:flex;gap:36px;align-items:flex-start}
.kaart.monster{position:relative;width:180px;height:262px;border:calc(var(--lw) + 1px) solid var(--mrand);padding:10px;text-align:center}
.beeld{height:150px;border-radius:calc(var(--straal) - 3px);background:color-mix(in srgb,var(--mrand) 18%,var(--k-achter));display:flex;align-items:center;justify-content:center;font-size:16px;color:var(--k-zacht)}
.naam{font-family:var(--disp),serif;font-size:24px;margin-top:8px}
.harten{font-size:17px;color:var(--hart);letter-spacing:1px}
.harten b{color:var(--k-tekst);font-weight:700;margin-left:4px}
.harten .leeg{opacity:.3}
.meds{margin-top:4px;min-height:28px}
.med{display:inline-block;padding:2px 8px;border-radius:14px;border:var(--lw) solid var(--magie);color:var(--magie);font-size:15px;margin-left:4px;letter-spacing:0}
.intentie{position:absolute;top:-18px;left:50%;transform:translateX(-50%);white-space:nowrap;background:var(--mrand);color:#fff4ec;font-size:17px;font-weight:700;padding:5px 12px;border-radius:16px;box-shadow:0 4px 10px rgba(0,0,0,.3)}
.kaart.plus{width:130px;height:262px;border:2px dashed var(--lijn);background:transparent;box-shadow:none;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--accent)}
.kaart.plus span{font-size:56px;line-height:1}
.kaart.plus small{font-size:16px;color:var(--zacht);margin-top:8px}
.midden{position:absolute;left:24px;top:352px;width:1000px;height:64px;display:flex;align-items:center;gap:26px;padding:0 20px;border-top:var(--lw) solid var(--lijn);border-bottom:var(--lw) solid var(--lijn)}
.ronde{font-family:var(--disp),serif;font-size:24px}
.goud{font-size:20px;color:var(--accent);font-weight:700}
.volg{display:flex;gap:8px}
.volg i{font-style:normal;width:52px;height:44px;border-radius:8px;border:var(--lw) solid var(--lijn);display:flex;align-items:center;justify-content:center;font-size:15px;color:var(--zacht)}
.volg i.nu{border:2.5px solid var(--accent);color:var(--tekst);font-weight:700;width:60px;height:50px}
.volg i.m{border-color:var(--mrand)}
.klaar{position:absolute;left:1040px;top:344px;width:216px;height:80px;border-radius:40px;background:var(--accent);color:var(--achter);display:flex;align-items:center;justify-content:center;font-family:var(--disp),serif;font-size:26px;font-weight:700;box-shadow:var(--schaduw)}
.held{position:absolute;left:32px;top:448px;width:230px}
.portret{width:200px;height:250px;border-radius:100px 100px 14px 14px;border:3px solid var(--accent);background:color-mix(in srgb,var(--accent) 14%,var(--achter));display:flex;align-items:center;justify-content:center;font-size:18px;color:var(--zacht);box-shadow:0 0 22px color-mix(in srgb,var(--accent) 45%,transparent)}
.hnaam{font-family:var(--disp),serif;font-size:26px;margin-top:8px}
.hnaam small{font-family:'%(tl)s',sans-serif;font-size:16px;color:var(--zacht)}
.held .harten b{color:var(--tekst)}
.anderen{position:absolute;left:250px;top:470px;display:flex;flex-direction:column;gap:12px}
.klein-p{width:92px;height:104px;border-radius:10px;border:var(--lw) solid var(--lijn);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:8px;font-size:16px;color:var(--zacht);text-align:center;line-height:1.25}
.klein-p b{color:var(--tekst)}
.hand{position:absolute;left:390px;top:500px;display:flex;gap:14px}
.kaart.actie{width:142px;height:200px;border:var(--lw) solid var(--lijn);padding:14px 10px;text-align:center;display:flex;flex-direction:column;align-items:center}
.kaart.actie.magisch{border-color:var(--magie)}
.kaart.actie.gekozen{border:3px solid var(--accent);box-shadow:var(--schaduw),0 0 26px color-mix(in srgb,var(--accent) 55%,transparent)}
.ico{font-size:44px;line-height:1.2;margin:10px 0 8px}
.anaam{font-family:var(--disp),serif;font-size:22px}
.atekst{font-size:17px;color:var(--k-zacht);margin-top:6px;line-height:1.25}
.zij{position:absolute;left:1050px;top:470px;display:flex;flex-direction:column;gap:12px}
.zij b{color:var(--accent)}
/* speltafel: alles wat je aanraakt is een kaart */
.kaartknoppen .rondje,.kaartknoppen .klein-p{background:var(--k-achter);color:var(--k-tekst);border-color:var(--lijn);box-shadow:0 6px 14px rgba(0,0,0,.45)}
.kaartknoppen .klein-p b,.kaartknoppen .zij b{color:#7a5216}
.kaartknoppen .klein-p{color:var(--k-zacht)}
.t-tafel .rondje,.t-tafel .klein-p{background:var(--k-achter);color:var(--k-tekst);border-color:var(--lijn);box-shadow:0 6px 14px rgba(0,0,0,.45)}
.t-tafel .klein-p b,.t-tafel .zij b{color:#7a5216}
.t-tafel .klein-p{color:var(--k-zacht)}
/* specvel */
.spec{background:#1b1714;color:#ece2cf;padding:28px 32px;height:auto;min-height:800px}
.spec h1{font-family:Cinzel,serif;font-weight:500;font-size:30px;margin:0 0 18px}
.kol{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.blok{border:1px solid #5c4a36;border-radius:12px;padding:16px}
.blok h2{font-size:24px;margin:0 0 6px}
.blok p.idee{font-size:15px;color:#cdbfa6;line-height:1.35;min-height:84px}
.vlakjes{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.vlakje{width:76px;font-size:11px;color:#cdbfa6;text-align:center}
.vlakje i{display:block;height:34px;border-radius:6px;border:1px solid rgba(255,255,255,.15);margin-bottom:3px}
.blok table{width:100%;border-collapse:collapse;font-size:14px;margin-top:6px}
.blok td{padding:3px 4px;border-bottom:1px solid #3a2f25}
.ok{color:#9fd49a}.matig{color:#e6c26a}.nee{color:#f08a7e}
.proef{margin-top:10px;padding:12px;border-radius:8px}
"""


def specvel():
    blokken = []
    for s in STIJLEN:
        r = s["rol"]
        vl = "".join(f'<div class="vlakje"><i style="background:{v}"></i>{k}<br>{v}</div>'
                     for k, v in [("achter", r["achter"]), ("kaart", s["kaart_achter"]), ("tekst kaart", s["kaart_tekst"]),
                                  ("lijn", r["lijn"]), ("accent", r["accent"]), ("monster", r["monsterrand"]), ("magie", r["magie"])])
        paren = [
            ("tekst op kaart", s["kaart_tekst"], s["kaart_achter"]),
            ("zachte tekst op kaart", s["kaart_zacht"], s["kaart_achter"]),
            ("tekst op ondergrond", r["tekst"], r["achter"]),
            ("accent op ondergrond", r["accent"], r["achter"]),
            ("magie op kaart", r["magie"], s["kaart_achter"]),
            ("monsterrand op kaart", r["monsterrand"], s["kaart_achter"]),
        ]
        rij = ""
        for naam, a, b in paren:
            c = contrast(a, b)
            kl = "ok" if c >= 4.5 else "matig" if c >= 3 else "nee"
            oordeel = "leesbaar" if c >= 4.5 else "alleen groot of rand" if c >= 3 else "te zwak"
            rij += f'<tr><td>{naam}</td><td class="{kl}">{c:.1f} : 1</td><td class="{kl}">{oordeel}</td></tr>'
        proef = (f'<div class="proef" style="background:{s["kaart_achter"]};color:{s["kaart_tekst"]}">'
                 f'<span style="font-family:\'{s["display"]}\',serif;font-size:26px">Trol · Vuur</span><br>'
                 f'<span style="font-size:17px">{TEKSTLETTER}: 2 schade aan één vijand, 4 vakjes ver.</span></div>')
        blokken.append(f"""<div class="blok"><h2 style="font-family:'{s['display']}',serif">{s['naam']}</h2>
<p class="idee">{s['idee']}</p><div class="vlakjes">{vl}</div>
<p style="font-size:14px;color:#cdbfa6"><b>Lichtheid:</b> {s['licht']}</p>
<p style="font-size:14px;color:#cdbfa6;margin-top:6px"><b>Letters:</b> {s['display']} voor namen en koppen, {TEKSTLETTER} voor alle tekst.</p>
{proef}<table>{rij}</table></div>""")
    return f"""<div class="vel spec"><h1>Drie stijlen naast elkaar</h1><div class="kol">{''.join(blokken)}</div>
<p style="margin-top:16px;font-size:15px;color:#cdbfa6;line-height:1.4">Vast in alle drie (de basislaag): de tekstletter {TEKSTLETTER}, tekst nooit onder 16 px, rood = monster en leven, blauw = magie, de accentkleur = wie aan de beurt is en goud. Contrast volgens WCAG: 4,5 : 1 voor gewone tekst, 3 : 1 voor grote tekst en randen.</p></div>"""


def main():
    css, html = [], []
    for s in STIJLEN:
        c, h = scherm(s)
        css.append(c)
        html.append(h)
    pagina = f"""<!doctype html><html lang="nl"><head><meta charset="utf-8">
<title>Heldenbord — stijlvoorstellen</title>
<link rel="stylesheet" href="{FONTS}">
<style>{BASIS.replace('%(tl)s', TEKSTLETTER)}{MIST_CSS}{PERK_CSS}{''.join(css)}</style></head><body>
{RAFEL_SVG}
{''.join(html)}
{specvel()}
</body></html>"""
    uit = Path(__file__).with_name("stijl.html")
    uit.write_text(pagina, encoding="utf-8")
    print("geschreven:", uit)


if __name__ == "__main__":
    main()
