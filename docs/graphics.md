# Eigen AI-graphics in Heldenbord

Voorstel, 13 december 2026. De beeldlaag (§3) is gebouwd; de beelden zelf nog niet.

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

## 3. Hoe het in de app komt: de beeldlaag (gebouwd 13 december 2026)

**Eén beeld, veel dingen.** Content verwijst niet naar een eigen plaatje, maar naar een **gedeeld basisbeeld plus een variant**:

```json
"beeld": "icoon/zwaard"
"beeld": { "van": "wezen/trol", "tint": "gif", "maat": 0.74 }
"beeld": { "van": "icoon/vlam", "tint": "vuur", "teken": "icoon/groei" }
```

| Variant | Wat het doet |
| --- | --- |
| `tint` | kleurvariant uit `app/src/beeld/tinten.ts` (vuur, ijs, gif, woud, steen, ijzer, goud, lucht, schaduw, bloed). Werkt op lijn-iconen (inktkleur), silhouetten (gloed en rand) én echte plaatjes (CSS-filter). |
| `maat` | groter of kleiner (goblin 0,74, bergreus 1,12) |
| `spiegel` | links ↔ rechts (de jager is de gespiegelde strijder) |
| `teken` | klein beeld erbovenop (een upgrade-talent krijgt een pijltje) |

Zo dragen nu **28 basisbeelden 71 dingen** (helden, monsters, voorwerpen, acties, talenten, toestanden). Een talent dat een actie geeft, krijgt vanzelf het beeld van die actie.

**Beter maken zonder code.** Per sleutel zoekt de app op volgorde:
1. een echt plaatje `app/src/beeld/img/<soort>/<naam>.webp` (of `.png`),
2. de getekende SVG die er nu is,
3. een terugval per soort (nooit een gat).

Eén bestand neerzetten verbetert dus alles wat op dat basisbeeld leunt, mét de varianten: `wezen/trol.webp` maakt in één keer Trol, Goblin (klein, groen) en Bergreus (groot, grijs) mooi. Sfeer werkt net zo: `sfeer/perkament.webp` wordt de textuur van alle kaarten, `sfeer/tafel.webp` de achtergrond.

**Portretstanden** (gebouwd 15 december 2026). Een wezen toont, als het plaatje er is, een ander portret naar zijn stand: `wezen/<naam>-ko` bij 0 leven, `-gewond` onder een derde van zijn leven, `-groei` zolang er na een nieuw niveau een talent klaarligt. Die volgorde geldt ook als er meer tegelijk waar is. Is er geen plaatje voor de stand (monsters, eigen wezens), dan blijft het gewone portret; de variant (tint, maat, spiegel) blijft altijd. In de code: `portret(w)` in `app/src/beeld/index.ts`.

**Wat eerst maken?** Open de app met `#beelden` achter de URL. Dat overzicht zet de basisbeelden op volgorde van gebruik en laat zien welke al een echt plaatje hebben. Bovenaan staat wat de meeste impact heeft.

**In de code.** Alleen `<Beeld r={…} w={…} />` (`app/src/beeld/Beeld.tsx`) tekent beelden; de rest van de app weet niet of iets een tekening of een plaatje is. De engine kent alleen het veld `beeld` (type `BeeldRef`) en kijkt er nooit naar.

- **Formaat:** WebP, portretten 512 px en iconen 256 px, transparant. Een portret staat met de voeten onderaan (het wordt onderaan uitgelijnd en vanaf daar geschaald).
- **Invulscherm voor je zoon (fase 4):** "Plaatje kiezen" kiest een basisbeeld plus tint en maat, of een foto van een eigen tekening (dan een eigen sleutel).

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
