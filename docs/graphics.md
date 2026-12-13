# Eigen AI-graphics in Heldenbord

Voorstel, 13 december 2026. Nog niets van gebouwd.

## 1. Wat er al is

| Bron | Wat | Bruikbaar voor Heldenbord? |
| --- | --- | --- |
| `C:\ClaudeCode\MM7\HUD` (8 Gemini-beelden, ook in Downloads) | 13 statusmedaillons, portretlijst (ijzer + gouden gloed), rode/blauwe balken, 6 ronde knoppen, minimap, mockup met 4 heldenportretten | **Ja, deels.** 4 medaillons zitten er al in (gif, verdoofd, bevroren, slaap). De zware lijsten passen niet meer bij de rustige stijl. De 4 portretten uit de mockup zijn klein (~110 px) en realistisch volwassen, dus alleen bruikbaar als tijdelijk plaatje. |
| `C:\ClaudeCode\MM7\tools\matte.py` | Maakt een echt transparante PNG uit hetzelfde AI-beeld op wit en op zwart, en knipt een vel in losse plaatjes | **Ja, het hart van de werkwijze.** Hergebruiken. |
| `C:\ClaudeCode\MM7\sprites-verbeteren` | Werkwijze en prompts voor Gemini (wit, dan zwart, seizoensreeksen) | **De werkwijze wel, de beelden niet:** dat zijn verbeterde MM7-sprites, beschermde content (CLAUDE.md §1). |
| `C:\ClaudeCode\partyrpg\assets\chatgpt` | ChatGPT-vellen met dorpsrekwisieten en schuren, plus een knipscript | **Nee.** Isometrische pixelart voor een kaart; Heldenbord tekent geen kaart. |

Conclusie: er is een goede **werkwijze** en een handvol bruikbare **UI-stukken**, maar nog geen eigen beelden van helden, monsters of voorwerpen. Dat is het werk.

## 2. Waar beelden komen

Op volgorde van wat het meeste oplevert aan tafel:

1. **Portretten** van helden, familiars en monsters (nu 5: Tovenaar, Uil, Strijder, Trol, IJsheks). Grootste winst: die zie je de hele avond.
2. **Voorwerpen** (16): zwaard, boog, staf, 2 harnassen, schild, 2 ringen, 5 drankjes, ijsbom, gifpijl, kikkerrol.
3. **Acties en spreuken** (10): aanvallen, vuur, ijs, kikker, zegen, genees, teleporteren, schildslag, strijdkreet, beschermen. Talentkaarten gebruiken dezelfde beelden.
4. **Toestanden** (nog 6 erbij): vliegend, weerstand, kikker, versneld, sterker, gezegend.
5. **Sfeer:** één achtergrondtextuur (perkament of steen) en eventueel één rustige kaderrand. Spaarzaam, want "minder druk".

## 3. Hoe het in de app komt

- **Een beeld is een veld in de content, niet in de code.** Elk monster, voorwerp, actie en talent krijgt een optioneel veld `beeld`, bijvoorbeeld `"beeld": "monsters/trol.webp"`. Zonder beeld valt de app terug op het huidige SVG-icoontje. Zo werkt alles meteen, en komen er beelden bij wanneer ze klaar zijn.
- **De engine merkt er niets van:** beelden zijn alleen interface.
- **Mappen:** `app/public/beeld/{helden,monsters,voorwerpen,acties,toestanden,sfeer}/<id>.webp`.
- **Formaat:** WebP, portretten 512 px en iconen 256 px. Geschat ~20 kB per stuk, ~60 beelden ≈ 1,5 MB. Dat werkt prima offline op de tablet.
- **Invulscherm voor je zoon (fase 4):** daar komt een knop "Plaatje kiezen". Hij kiest uit de bestaande beelden, of maakt een **foto van zijn eigen tekening**. Een eigen getekend monster op het bord is waarschijnlijk het leukste van alles.

## 4. Werkwijze per beeld (Gemini, gratis)

1. Plak de **stijlzin** (hieronder), plus wat je wilt, op een **witte** achtergrond.
2. Tevreden? Vraag in hetzelfde gesprek: *"Exact hetzelfde beeld, maar op een effen zwarte achtergrond."*
3. Zet beide in `art/ruw/` als `<id>_wit.png` en `<id>_zwart.png`.
4. Daarna draait `tools/beeld.py`, een kopie van `matte.py` met export naar WebP. Dat maakt de transparante, verkleinde versie en zet hem op de juiste plek.

Iconen van één soort kunnen ook als **vel van 3×3** in één beeld. Dan zijn ze vanzelf even groot en hebben ze dezelfde stijl, en het script knipt ze los. Voor portretten werkt één per beeld beter.

### Stijlzin (overal dezelfde, voor eenheid)

> Hand-painted fantasy RPG icon in the style of late-1990s classic computer RPGs (Might and Magic VII, Morrowind): warm muted colours, soft painterly shading, clear readable silhouette, friendly rather than scary (for a family game with an 8-year-old), no text, no frame, centred, single object, plain flat white background.

Portretten: vervang "icon" door *"character portrait, head and shoulders, facing slightly left"*.

## 5. Wat ik nodig heb om te beginnen

- Een akkoord op de stijlzin, of een eigen variant.
- De eerste ronde: de **5 portretten**.

Als je wilt, maak ik eerst het script en de koppeling met de bestaande MM7-stukken als proef. Dan zie je hoe het werkt voordat je gaat genereren.
