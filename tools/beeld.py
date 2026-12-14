"""
Knipt AI-beeldvellen in losse, transparante WebP's voor de app.

    python tools/beeld.py              alle vellen in art/ruw
    python tools/beeld.py vel01 vel03  alleen deze vellen
    python tools/beeld.py sfeer        alleen de sfeerbeelden (art/ruw/sfeer-<naam>.*)

Invoer: art/ruw/<vel>_zwart.(jpeg|jpg|png) of <vel>_wit.(...), één achtergrond is genoeg.
Welke cel welke naam krijgt staat in tools/vellen.json.
Uitvoer: packages/app/src/beeld/img/<map>/<naam>.webp, plus een controlevel per vel in
art/voorbeeld/<vel>.png (elk beeld op donker én op perkament, zoals in de app).

Hoe de achtergrond weggaat (één achtergrond, dus schatten):
1. Per pixel: hoe ver wijkt hij af van de achtergrondkleur (d).
2. Achtergrond = alles wat bijna de achtergrondkleur heeft én aan de rand van de cel vastzit.
   Donkere delen binnen een figuur (een zwarte kat op zwart) blijven zo gewoon staan.
3. Doorzichtigheid: zwakke pixels (gloed, glas, zachte rand) worden half doorzichtig naar
   hun afwijking, met de kleur 'teruggerekend' zodat er geen zwart of wit randje blijft.
   Hoe verder een pixel binnen de figuur ligt, hoe ondoorzichtiger.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
RUW = ROOT / "art" / "ruw"
VOORBEELD = ROOT / "art" / "voorbeeld"
IMG = ROOT / "packages" / "app" / "src" / "beeld" / "img"
VELLEN = json.loads((Path(__file__).parent / "vellen.json").read_text(encoding="utf-8"))

RUIS = 10.0      # afwijking die nog als jpeg-ruis telt
VOL = 80.0       # afwijking waarbij een losse pixel helemaal dekt
ACHTERGROND = 26.0  # tot deze afwijking kan een pixel achtergrond zijn
DIEPTE = 20.0    # px binnen de figuur waarna alles dekt (alleen op zwart)
GAT = 14.0       # omsloten gaten (binnen een ring, boog of kroon): zo dicht bij de achtergrondkleur...
GAT_MIN = 120    # ...en minstens zo groot (px), dan is het ook achtergrond
MARGE = 0.04     # lege rand rond elk beeld in het eindformaat

DONKER = (20, 16, 13)
PERKAMENT = (196, 171, 124)


def zoek_bestand(naam: str, kleur: str) -> Path | None:
    for ext in ("jpeg", "jpg", "png", "webp"):
        p = RUW / f"{naam}_{kleur}.{ext}"
        if p.exists():
            return p
    return None


def zoek_vel(naam: str) -> tuple[Path, str] | None:
    for kleur in ("zwart", "wit"):
        p = zoek_bestand(naam, kleur)
        if p:
            return p, kleur
    return None


def laad(p: Path) -> np.ndarray:
    return np.asarray(Image.open(p).convert("RGB"), dtype=np.float32)


def paar_uitknippen(zw: np.ndarray, wi: np.ndarray) -> np.ndarray:
    """Hetzelfde beeld op zwart en op wit: doorzichtigheid exact uit het verschil."""
    alfa = np.clip(1 - (wi - zw).mean(axis=2) / 255.0, 0, 1)
    alfa = np.where(alfa < 0.03, 0.0, alfa)
    a = np.maximum(alfa, 1e-3)[..., None]
    return np.dstack([np.clip(zw / a, 0, 255), alfa])


INKT = np.array([30, 22, 14], dtype=np.float32)


def inkt_uitknippen(cel: np.ndarray) -> np.ndarray:
    """Zwarte inkt op wit: overal dezelfde inktkleur, doorzichtigheid uit de donkerte (de app kleurt en laat gloeien)."""
    d = 255 - cel.min(axis=2)
    alfa = np.clip((d - RUIS) / (200 - RUIS), 0, 1)
    return np.dstack([np.broadcast_to(INKT, cel.shape), alfa])


def losse_vormen(bron: np.ndarray, per_rij: list[int]) -> list[np.ndarray]:
    """Vel zonder vast raster: zoek de losse vormen, rij voor rij van links naar rechts."""
    bg = np.median(np.concatenate([bron[0], bron[-1], bron[:, 0], bron[:, -1]]), axis=0)
    d = np.abs(bron - bg).max(axis=2)
    vorm = ndimage.binary_dilation(d > ACHTERGROND, iterations=4)
    lab, n = ndimage.label(vorm)
    vakken = ndimage.find_objects(lab)
    maten = ndimage.sum(np.ones_like(d), lab, index=np.arange(1, n + 1))
    stukken = [(i + 1, v) for i, v in enumerate(vakken) if maten[i] >= 400]
    if len(stukken) != sum(per_rij):
        raise ValueError(f"{len(stukken)} vormen gevonden, {sum(per_rij)} verwacht")
    stukken.sort(key=lambda t: (t[1][0].start + t[1][0].stop) / 2)
    uit, i = [], 0
    for aantal in per_rij:
        rij = sorted(stukken[i:i + aantal], key=lambda t: t[1][1].start)
        i += aantal
        for nr, (ys, xs) in rij:
            y0, y1 = max(0, ys.start - 8), min(bron.shape[0], ys.stop + 8)
            x0, x1 = max(0, xs.start - 8), min(bron.shape[1], xs.stop + 8)
            cel = bron[y0:y1, x0:x1].copy()
            ander = (lab[y0:y1, x0:x1] != nr) & (lab[y0:y1, x0:x1] > 0)
            cel[ander] = bg  # buren die in het vak steken weghalen
            uit.append(cel)
    return uit


def uitknippen(cel: np.ndarray, kleur: str, gaten: bool = True, rond: bool = False) -> np.ndarray:
    """cel: HxWx3 float (0-255) → HxWx4 float met alfa 0-1 en teruggerekende kleur."""
    rand = np.concatenate([cel[0], cel[-1], cel[:, 0], cel[:, -1]])
    bg = np.median(rand, axis=0)
    d = np.abs(cel - bg).max(axis=2)

    laag = d < ACHTERGROND
    lab, _ = ndimage.label(laag)
    randlabels = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    achter = np.isin(lab, randlabels[randlabels > 0])
    # omsloten gaten: vlak, bijna exact de achtergrondkleur, niet te klein
    glab, ng = ndimage.label(d < GAT) if gaten else (None, 0)
    if ng:
        maten = ndimage.sum(np.ones_like(d), glab, index=np.arange(1, ng + 1))
        groot = np.flatnonzero(maten >= GAT_MIN) + 1
        achter |= np.isin(glab, groot)

    zwak = np.clip((d - RUIS) / (VOL - RUIS), 0, 1)
    if kleur == "wit":
        # op wit zijn figuren licht of verzadigd genoeg; gloed en licht blijven zo doorschijnend
        alfa = np.where(achter, 0.0, zwak)
    else:
        # op zwart kunnen figuren zelf donker zijn (raaf, zwarte kat): diep binnenin altijd dekkend
        diep = np.clip(ndimage.distance_transform_edt(~achter) / (DIEPTE if gaten else 4.0), 0, 1)
        alfa = np.where(achter, zwak * 0.5, np.maximum(zwak, diep))

    if rond:
        # medaillon: alles binnen de schijf is dicht, ook waar het donker is
        ys, xs = np.where(alfa > 0.5)
        cy, cx = (ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2
        r = min(ys.max() - ys.min(), xs.max() - xs.min()) / 2 * 0.9
        yy, xx = np.ogrid[:alfa.shape[0], :alfa.shape[1]]
        alfa = np.where((yy - cy) ** 2 + (xx - cx) ** 2 <= r * r, 1.0, alfa)

    # kleur terugrekenen: pixel = a*kleur + (1-a)*bg
    a = np.maximum(alfa, 1e-3)[..., None]
    kleur_rgb = np.clip((cel - (1 - a) * bg) / a, 0, 255)
    return np.dstack([kleur_rgb, alfa])


def plaatsen(rgba: np.ndarray, px: int, onderaan: bool) -> Image.Image:
    alfa = rgba[..., 3]
    ys, xs = np.where(alfa > 0.25)
    if len(xs) == 0:
        raise ValueError("lege cel")
    y0, y1 = ys.min(), ys.max() + 1
    x0, x1 = xs.min(), xs.max() + 1
    # een paar px zachte rand meenemen
    y0, x0 = max(0, y0 - 3), max(0, x0 - 3)
    y1, x1 = min(alfa.shape[0], y1 + 3), min(alfa.shape[1], x1 + 3)
    stuk = rgba[y0:y1, x0:x1]
    im = Image.fromarray(np.dstack([stuk[..., :3], stuk[..., 3] * 255]).round().astype(np.uint8), "RGBA")

    ruimte = px * (1 - 2 * MARGE)
    schaal = min(ruimte / im.width, ruimte / im.height)
    im = im.resize((max(1, round(im.width * schaal)), max(1, round(im.height * schaal))), Image.LANCZOS)
    doek = Image.new("RGBA", (px, px), (0, 0, 0, 0))
    x = (px - im.width) // 2
    y = px - im.height - round(px * MARGE * 0.5) if onderaan else (px - im.height) // 2
    doek.alpha_composite(im, (x, y))
    return doek


def strak(rgba: np.ndarray) -> Image.Image:
    """Randornament: strak op de dekkende vorm, ware grootte, zodat een rail precies op de beeldrand eindigt."""
    rgba = rgba.copy()
    # het randlicht uit de prompt laat een zwak waas (dekking ~0,25) rond het metaal: weg ermee
    rgba[..., 3] = np.clip((rgba[..., 3] - 0.3) / 0.7, 0, 1)
    ys, xs = np.where(rgba[..., 3] > 0.5)
    if len(xs) == 0:
        raise ValueError("lege cel")
    stuk = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return Image.fromarray(np.dstack([stuk[..., :3], stuk[..., 3] * 255]).round().astype(np.uint8), "RGBA")


def rails(doel: Path, spec: dict) -> None:
    """Rechte stukken rail, geknipt uit de hoeken zelf: de CSS-rand wordt zo hetzelfde metaal als het ornament.
    spec: naam -> [bronbeeld, x0, y0, x1, y1], [bronbeeld, "spiegel" | "spiegel-x" | "spiegel-xy"] of [bronbeeld, "goud" | "rood"]. De rail houdt dezelfde afstand tot de beeldrand als in de hoek,
    zodat hij in de app op dezelfde schaal precies op de rail van de hoek aansluit."""
    for naam, (bron, *vak) in spec.items():
        im = Image.open(doel / f"{bron}.webp").convert("RGBA")
        if vak == ["spiegel"]:  # boven-onder (alleen voor kleine stukken: daar valt het omgekeerde licht niet op)
            im = im.transpose(Image.FLIP_TOP_BOTTOM)
        elif vak == ["spiegel-x"]:  # links-rechts
            im = im.transpose(Image.FLIP_LEFT_RIGHT)
        elif vak == ["spiegel-xy"]:
            im = im.transpose(Image.ROTATE_180)
        elif len(vak) == 1 and vak[0] in TINTEN:  # vooraf getint: een CSS-filter zou ook de tekst in een knop kleuren
            im = tint(im, TINTEN[vak[0]])
        else:
            im = im.crop(tuple(vak))
        im.save(doel / f"{naam}.webp", "WEBP", lossless=True)


# brons → goud of rood: helderheid van het brons, op een kleurverloop van donker via midden naar licht
TINTEN = {
    "goud": [(34, 23, 8), (176, 130, 52), (252, 226, 156)],
    "rood": [(26, 6, 4), (146, 38, 25), (236, 140, 108)],
}


def tint(im: Image.Image, stops: list) -> Image.Image:
    a = np.asarray(im, dtype=np.float32)
    l = np.clip((a[..., :3] @ np.array([0.299, 0.587, 0.114])) / 255 * 1.7, 0, 1)
    s0, s1, s2 = (np.array(c, dtype=np.float32) for c in stops)
    t = l[..., None]
    rgb = np.where(t < 0.5, s0 + (s1 - s0) * (t / 0.5), s1 + (s2 - s1) * ((t - 0.5) / 0.5))
    return Image.fromarray(np.dstack([rgb, a[..., 3]]).round().astype(np.uint8), "RGBA")


def controlevel(beelden: list[tuple[str, Image.Image]], n: int) -> Image.Image:
    t = 160
    vel = Image.new("RGB", (n * t * 2, n * t), DONKER)
    for i, (_, im) in enumerate(beelden):
        r, k = divmod(i, n)
        schaal = t / max(im.width, im.height)
        klein = Image.new("RGBA", (t, t), (0, 0, 0, 0))
        k2 = im.resize((max(1, round(im.width * schaal)), max(1, round(im.height * schaal))), Image.LANCZOS)
        klein.alpha_composite(k2, ((t - k2.width) // 2, (t - k2.height) // 2))
        for j, ondergrond in enumerate((DONKER, PERKAMENT)):
            vak = Image.new("RGBA", (t, t), ondergrond + (255,))
            vak.alpha_composite(klein)
            vel.paste(vak.convert("RGB"), (j * n * t + k * t, r * t))
    return vel


def verwerk(naam: str) -> None:
    cfg = VELLEN[naam]
    gevonden = zoek_vel(naam)
    if not gevonden:
        print(f"{naam}: geen bestand in art/ruw")
        return
    pad, kleur = gevonden
    bron = laad(pad)
    wit = zoek_bestand(naam, "wit") if kleur == "zwart" else None
    tweede = laad(wit) if wit else None
    if tweede is not None and tweede.shape != bron.shape:
        tweede = None
    px, mapnaam = cfg.get("px", 0), cfg["map"]
    n = cfg.get("n") or max(cfg["vrij"])
    h, w = bron.shape[:2]
    doel = IMG / mapnaam
    doel.mkdir(parents=True, exist_ok=True)
    onderaan = mapnaam in ("wezen", "plek")
    vormen = losse_vormen(bron, cfg["vrij"]) if "vrij" in cfg else None
    beelden = []
    for i, beeldnaam in enumerate(cfg["namen"]):
        r, k = divmod(i, n)
        vak = (slice(round(r * h / n), round((r + 1) * h / n)), slice(round(k * w / n), round((k + 1) * w / n)))
        if vormen is not None:
            rgba = uitknippen(vormen[i], kleur)
        elif tweede is not None:
            rgba = paar_uitknippen(bron[vak], tweede[vak])
        elif cfg.get("inkt"):
            rgba = inkt_uitknippen(bron[vak])
        else:
            gaten = cfg.get("gaten", True) and beeldnaam not in cfg.get("dicht", [])  # dicht: donkere opening (grot, mijn) blijft dekkend
            rgba = uitknippen(bron[vak], kleur, gaten=gaten, rond=cfg.get("rond", False))
        im = strak(rgba) if cfg.get("strak") else plaatsen(rgba, px, onderaan)
        for uit in [beeldnaam, *cfg.get("ook", {}).get(beeldnaam, [])]:
            im.save(doel / f"{uit}.webp", "WEBP", quality=88, method=4)
        beelden.append((beeldnaam, im))
    VOORBEELD.mkdir(parents=True, exist_ok=True)
    controlevel(beelden, n).save(VOORBEELD / f"{naam}.png")
    if cfg.get("rails"):
        rails(doel, cfg["rails"])
    soort = "zwart+wit" if tweede is not None else ("inkt" if cfg.get("inkt") else kleur)
    print(f"{naam}: {len(beelden)} beelden ({soort}) -> img/{mapnaam}/")


def sfeer() -> None:
    """Sfeerbeelden (geen raster): art/ruw/sfeer-<naam>.* wordt img/sfeer/<naam>.webp."""
    for p in sorted(RUW.glob("sfeer-*.*")):
        uit = IMG / "sfeer" / f"{p.stem.removeprefix('sfeer-')}.webp"
        uit.parent.mkdir(parents=True, exist_ok=True)
        Image.open(p).convert("RGB").save(uit, "WEBP", quality=85, method=4)
        print(f"sfeer: {p.name} -> img/sfeer/{uit.name}")


if __name__ == "__main__":
    namen = sys.argv[1:] or [k for k in VELLEN if not k.startswith("_")] + ["sfeer"]
    for v in namen:
        sfeer() if v == "sfeer" else verwerk(v)
