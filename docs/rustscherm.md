# Rustscherm (gebouwd 15 december 2026)

**Gebouwd:** `packages/app/src/kamp.tsx` + `omgeving.ts`. Landschap achter het hele scherm (mist erover), tot drie plekken op de grondlijn, buit als buidel, rechtsonder **Rusten** en **Omgeving**. De kiezer toont vanzelf alle beelden in `img/sfeer/land-*` en `img/plek/*`; de keuze staat per toestel in localStorage (`heldenbord-omgeving`), los van het spel. Kampvuur = rusten, andere plekken melden "komt later".

---

Het oorspronkelijke plan:

Het kamp tussen de gevechten wordt opnieuw opgebouwd: een **omgeving** in het midden, de **groep als kaarten onderin**, en alles met één tik bereikbaar.

## 1. Wat de gebruiker vroeg

- Alle groepsleden als kaarten onderin.
- Een **modulaire omgeving**: een landschap als achtergrond (bergen, heuvels, woestijn, woud …) met plekken erop (kampvuur, kasteel, grot, steiger, ruïne, tempel, smidse, winkel …).
- **Plekken doen iets**, maar die functies komen later. Nu: aantikbaar, met "komt later".
- Prettiger: **iemand aantikken = meteen zijn rugzak**.

## 2. Indeling (tablet liggend, 1280 × 800)

```
┌──────────────────────────────────────────────────────────────┐
│  monsters klaarzetten (zoals nu)                    [⚙] [📜] │  boven
├──────────────────────────────────────────────────────────────┤
│  ░░░░ bergen / heuvels / woestijn … (achtergrond) ░░░░░░░░░░ │
│      [kasteel]          [kampvuur]          [smidse]          │  omgeving
│   ─────────────── grondlijn ───── buit 🎒 ─────────────────── │  (tik = plek)
│  "Gewonnen · +12 XP · +5 goud"                  [Omgeving ▾]  │
├──────────────────────────────────────────────────────────────┤
│ [Tovenaar] [Uil] [Strijder] [Jager]          [Gevecht begin.] │  groep
└──────────────────────────────────────────────────────────────┘
```

- **Groepskaart** per lid (helden en familiars): portret (met portretstand: gewond, bewusteloos, groei), naam, niveau, levens- en manabalk.
  - **Tik op de kaart:** meteen de rugzak van die held.
  - **Tik op het gouden "talent"-lintje:** het Groei-scherm.
- **Buit** ligt als buidel op de grond in de omgeving. Tik erop en het buitscherm opent.
- **Uitslag van het vorige gevecht** komt als één regel onder de omgeving. Het grote venster "Tussen de gevechten" verdwijnt.

## 3. De omgeving: lagen, geen vaste plaatjes

Eén omgeving = **achtergrond + tot 3 plekken + tijd van de dag**. Alles hergebruikt dezelfde beelden (CLAUDE.md: gedeelde beelden plus varianten).

| Laag | Beelden | Variant |
| --- | --- | --- |
| Achtergrond | `sfeer/land-<naam>`: bergen, heuvels, woestijn, woud, kust, sneeuw, moeras, vlakte (donker gegenereerd: schemer/maanlicht, randen vervagen naar zwart) | kleurfilter voor sfeer: schemer of diepe nacht; nooit lichter dan het beeld zelf |
| Plekken | `plek/<naam>`: kampvuur, kasteel, grot, steiger, ruïne, tempel, smidse, winkel, herberg, toren, molen, waterput, tenten, mijn, brug, runestenen | links, midden of rechts op de grondlijn; spiegelen mag |
| Licht | het kampvuur geeft 's nachts een warme gloed (CSS) | — |

- **Wie kiest:** de spelers, vrij, via de knop **Omgeving**: een achtergrond, tot drie plekken en de tijd van de dag. Dit is de standaard, want het past bij "de engine kent geen plaatsen, het verhaal maken de spelers".
  - *Alternatief:* de app kiest willekeurig en je kunt opnieuw schudden.
- **Opslag:** de keuze is interface, geen spelregel. Ze komt dus in de app-opslag, niet in de engine.
- **Zonder plaatje** tekent de app een rustige silhouet-terugval, net als nu bij beelden, zodat het scherm meteen werkt.

## 4. Wat de plekken doen

| Plek | Nu | Later (functie bouwen we later in) |
| --- | --- | --- |
| Kampvuur | **Rusten** (bestaande regel: leven en mana vol) | — |
| Alle andere | aantikbaar: naam + "komt later" | winkel, smidse (repareren/verbeteren), tempel (zegen/genezen), herberg … |

## 5. Groepsbalk (gebouwd 15 december 2026)

De groepsbalk staat onderin het hele spel, in gevecht en kamp (`packages/app/src/groepsbalk.tsx`). Indeling naar voorbeeld van de gebruiker: één strakke donkere balk, per lid een portret met een dunne verticale levensbalk links en manabalk rechts, effecten als munten half over de bovenrand, een gouden groei-munt als er een talent klaarligt. Wie aan de beurt is, krijgt een gloeiend gouden kader. Tik = rugzak, groei-munt = Groei, en tijdens het kiezen van een doelwit is het vak het doelwit.

### Oude vraag: partybalk tijdens gevechten?

De vraag stond nog open. **Standaard in dit plan: alleen in het rustscherm.** Het gevechtsscherm blijft zoals het is. Wil je de kaartenrij ook in gevechten, dan is dat een tweede stap: het heldenblad links verandert dan mee.

## 6. Stappen

1. Kaartenrij onderin + tik = rugzak, talentlintje = groei (werkt meteen, zonder nieuwe beelden).
2. Omgevingslaag met terugval-silhouetten, plekken aantikbaar, kampvuur = rusten, buidel = buit.
3. Kiezer **Omgeving** (achtergrond, plekken, tijd van de dag) + opslag.
4. Beelden erin zodra ze gegenereerd zijn (prompts hieronder), via `tools/beeld.py`.

---

## Prompts

**Stand (15 december 2026):** geknipt en klaar: alle 18 plekken (`img/plek/*`, vel 19 en 20) en de landschappen woud, kust en heuvels (`img/sfeer/land-*`). Nog te maken: bergen, woestijn, sneeuw, moeras en vlakte. Nog niet in de app gebruikt: dat komt met het nieuwe rustscherm (`docs/agenda.md`).

### Achtergronden (`art/ruw/sfeer-land-<naam>.jpeg`, één per beeld, geen raster)

Breed beeld, **donker** (stijl Nevel: bijna-zwart #14100d met mist). Het landschap is een gedempt silhouet in schemer of maanlicht, dat aan de randen wegzakt in het donker. Zo loopt het naadloos over in de rest van het scherm. De onderste strook is een rustige, vlakke grond, want daar komen de plekken op te staan. Het warme licht komt straks van de plekken zelf: kampvuur en verlichte ramen.

```text
A wide panoramic dark fantasy landscape background, 21:9, for a tabletop game app with a dark gothic interface. Hand-painted in the style of late-1990s classic computer RPGs, soft painterly shading. Low-key and moody: deep dusk turning to night, faint cool moonlight, drifting mist, desaturated muted colours (dark umber, slate, deep olive, smoky blue). The whole image is dark: nothing brighter than a dim grey-blue, no bright sky, no sun, no sunset glow. The top edge and the left and right edges fade smoothly into near-black (#14100d), like a vignette, so the image blends into a dark screen. Shapes in the distance read as soft silhouettes in the mist. The bottom quarter is an even, empty, dimly lit ground strip running the full width (grass or the local ground), with nothing standing on it: no buildings, no people, no animals, no tents, no fire, no lights. Depth comes from the middle and far distance only. No text, no frame, no logos.
Landscape: <KIES ÉÉN>
```

Vul in, één per beeld:
- `bergen`: rugged snowy mountain range in the far distance, pine slopes in the middle distance.
- `heuvels`: rolling green hills with hedgerows and a few lone trees, distant blue hills.
- `woestijn`: wide sand dunes and distant red rock mesas, pale sky.
- `woud`: the edge of an old deep forest, tall mossy trees in the middle distance.
- `kust`: a calm sea bay with distant cliffs; the ground strip is a sandy beach. *(voor de steiger)*
- `sneeuw`: a snowy plain with frosted pines and distant icy peaks.
- `moeras`: misty marshland with reeds, still pools and twisted trees.
- `vlakte`: open grassland under a big sky, a few distant farms.

### Plekken, vel 19 (`art/ruw/vel19_zwart.jpeg`, 3×3)

Alle plekken in hetzelfde perspectief en dezelfde schaal, met de voet plat op de onderkant van het vak. Zo staan ze straks netjes op de grondlijn. Ze zijn **donker belicht, net als de achtergronden**: schemer en maanlicht, met hooguit kleine warme lichtpunten (vuur, een verlicht raam, een lantaarn).

```text
A sprite sheet: a square image (1:1) divided into an even 3×3 grid of equal square cells, with generous empty black margin around each object so no object touches a cell edge or another object. One location per cell, all seen from the same slight three-quarter side view at eye level, each standing on its own small patch of ground whose flat bottom rests on the bottom of the cell, ordered row by row, left to right. No grid lines, no borders, no text, no labels, no people, no animals.
Hand-painted dark fantasy RPG art in the style of late-1990s classic computer RPGs: soft painterly shading, clear readable silhouette. Low-key night scene lighting: dim cool moonlight from above, desaturated muted colours (dark umber, slate, deep olive), deep shadows on the object itself. The only warm light comes from small sources on the object (fire, a lit window, a lantern), glowing softly in amber. No daylight, no bright colours.
Plain flat pure black background (#000000). Give every object a faint cool rim light along its edges so its silhouette stays readable against the black. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself.
Row 1: a campfire ring of stones with logs and a small cooking pot on a tripod, fire burning; a small stone castle with two towers and a gate; the dark mouth of a cave in a rocky hillside.
Row 2: a wooden jetty on posts with a small rowing boat tied to it; a crumbling overgrown stone ruin with broken arches; a small columned temple of pale stone with a domed roof, no religious symbols.
Row 3: a village smithy with an open forge, anvil and chimney smoke; a small shop with a striped awning, crates and a hanging sign without text; a cosy timber inn with a lit window and a sign without text.
```

### Plekken, vel 20 (`art/ruw/vel20_zwart.jpeg`, 3×3)

Zelfde prompt, alleen de rijen anders:

```text
Row 1: a tall round stone wizard's tower; a wooden windmill with cloth sails; a stone water well with a small roof and a bucket.
Row 2: a camp of two canvas tents with bedrolls; the timber-framed entrance of a mine in a rock face, with a cart on rails; an arched stone bridge over a small stream.
Row 3: a circle of tall standing stones with carved runes; a lone huge old oak tree; a wooden watchtower on stilts with a ladder.
```

### Buit op de grond

Hiervoor is geen nieuw beeld nodig: `icoon/buidel` (vel 2), eventueel met een stapeltje voorwerpen erbij.
