"""
Knipt AI-beeldvellen in losse, transparante WebP's voor de app.

    python tools/beeld.py              alle vellen in art/ruw
    python tools/beeld.py vel01 vel03  alleen deze vellen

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


def zoek_vel(naam: str) -> tuple[Path, str] | None:
    for kleur in ("zwart", "wit"):
        for ext in ("jpeg", "jpg", "png", "webp"):
            p = RUW / f"{naam}_{kleur}.{ext}"
            if p.exists():
                return p, kleur
    return None


def uitknippen(cel: np.ndarray, kleur: str) -> np.ndarray:
    """cel: HxWx3 float (0-255) → HxWx4 float met alfa 0-1 en teruggerekende kleur."""
    rand = np.concatenate([cel[0], cel[-1], cel[:, 0], cel[:, -1]])
    bg = np.median(rand, axis=0)
    d = np.abs(cel - bg).max(axis=2)

    laag = d < ACHTERGROND
    lab, _ = ndimage.label(laag)
    randlabels = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    achter = np.isin(lab, randlabels[randlabels > 0])
    # omsloten gaten: vlak, bijna exact de achtergrondkleur, niet te klein
    glab, ng = ndimage.label(d < GAT)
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
        diep = np.clip(ndimage.distance_transform_edt(~achter) / DIEPTE, 0, 1)
        alfa = np.where(achter, zwak * 0.5, np.maximum(zwak, diep))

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


def controlevel(beelden: list[tuple[str, Image.Image]], n: int) -> Image.Image:
    t = 160
    vel = Image.new("RGB", (n * t * 2, n * t), DONKER)
    for i, (_, im) in enumerate(beelden):
        r, k = divmod(i, n)
        klein = im.resize((t, t), Image.LANCZOS)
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
    bron = np.asarray(Image.open(pad).convert("RGB"), dtype=np.float32)
    n, px, mapnaam = cfg["n"], cfg["px"], cfg["map"]
    h, w = bron.shape[:2]
    doel = IMG / mapnaam
    doel.mkdir(parents=True, exist_ok=True)
    onderaan = mapnaam == "wezen"
    beelden = []
    for i, beeldnaam in enumerate(cfg["namen"]):
        r, k = divmod(i, n)
        cel = bron[round(r * h / n):round((r + 1) * h / n), round(k * w / n):round((k + 1) * w / n)]
        im = plaatsen(uitknippen(cel, kleur), px, onderaan)
        for uit in [beeldnaam, *cfg.get("ook", {}).get(beeldnaam, [])]:
            im.save(doel / f"{uit}.webp", "WEBP", quality=88, method=4)
        beelden.append((beeldnaam, im))
    VOORBEELD.mkdir(parents=True, exist_ok=True)
    controlevel(beelden, n).save(VOORBEELD / f"{naam}.png")
    print(f"{naam}: {len(beelden)} beelden ({kleur}) -> img/{mapnaam}/")


if __name__ == "__main__":
    namen = sys.argv[1:] or [k for k in VELLEN if not k.startswith("_")]
    for v in namen:
        verwerk(v)
