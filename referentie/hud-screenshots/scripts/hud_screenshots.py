#!/usr/bin/env python3
import json
import os
import sys
import time
import urllib.request

GAMES = {
    "baldurs_gate_3": 1086940,
    "divinity_original_sin_2_de": 435150,
    "diablo_iv": 2344520,
    "pillars_of_eternity": 291650,
    "pillars_of_eternity_2_deadfire": 560130,
    "pathfinder_wrath_of_the_righteous": 1184370,
}

PER_GAME = int(sys.argv[1]) if len(sys.argv) > 1 else 6
OUT = "hud_screenshots"
UA = {"User-Agent": "Mozilla/5.0 (HUD style study; personal use)"}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, appid in GAMES.items():
        api = f"https://store.steampowered.com/api/appdetails?appids={appid}&l=english"
        try:
            data = json.loads(get(api))[str(appid)]
        except Exception as e:
            print(f"[{name}] API-fout: {e}")
            continue
        if not data.get("success"):
            print(f"[{name}] geen gegevens voor appid {appid}")
            continue
        shots = data["data"].get("screenshots", [])[:PER_GAME]
        folder = os.path.join(OUT, name)
        os.makedirs(folder, exist_ok=True)
        for i, s in enumerate(shots, 1):
            url = s["path_full"].split("?")[0]
            path = os.path.join(folder, f"{name}_{i:02d}.jpg")
            if os.path.exists(path):
                continue
            try:
                with open(path, "wb") as f:
                    f.write(get(url))
                print(f"[{name}] {path}")
            except Exception as e:
                print(f"[{name}] mislukt: {url} ({e})")
            time.sleep(0.5)

    print("\nKlaar. Niet op Steam, dus handmatig:")
    print("  - Diablo III: eigen screenshot of https://www.mobygames.com (zoek 'Diablo III', tab Screenshots)")
    print("  - Might and Magic VII: eigen screenshot (GOG-versie) of MobyGames, tab Screenshots")
    print("Tip: kies per game 1-2 beelden waar de HUD goed zichtbaar is en upload die in de chat.")


if __name__ == "__main__":
    main()
