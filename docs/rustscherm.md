# Rustscherm: plan (voorstel, 15 december 2026)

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
| Achtergrond | `sfeer/land-<naam>`: bergen, heuvels, woestijn, woud, kust, sneeuw, moeras, vlakte | tijd van de dag als kleurfilter: dag, schemer, nacht |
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

### Achtergronden (`art/ruw/sfeer-land-<naam>.jpeg`, één per beeld, geen raster)

Breed beeld. De onderste strook moet een rustige, vlakke grond zijn, want daar komen de plekken op te staan. Neutraal daglicht, zodat de app er zelf schemer en nacht van kan maken.

```text
A wide panoramic fantasy landscape background, 21:9, for a family tabletop game app. Hand-painted in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading, calm and friendly. Neutral soft daylight, slightly overcast, no strong shadows, no sunset colours. The bottom quarter is an even, empty, gently lit ground strip running the full width (grass or the local ground), with nothing standing on it: no buildings, no people, no animals, no tents, no fire. Depth comes from the middle and far distance only. No text, no frame, no logos.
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

### Plekken, vel A (`art/ruw/vel17_zwart.jpeg`, 3×3)

Alle plekken in hetzelfde perspectief en dezelfde schaal, met de voet plat op de onderkant van het vak. Zo staan ze straks netjes op de grondlijn.

```text
A sprite sheet: a square image (1:1) divided into an even 3×3 grid of equal square cells, with generous empty black margin around each object so no object touches a cell edge or another object. One location per cell, all seen from the same slight three-quarter side view at eye level, each standing on its own small patch of ground whose flat bottom rests on the bottom of the cell, ordered row by row, left to right. No grid lines, no borders, no text, no labels, no people, no animals.
Hand-painted fantasy RPG art in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading, clear readable silhouette, cosy and friendly, neutral soft daylight.
Plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself.
Row 1: a campfire ring of stones with logs and a small cooking pot on a tripod, fire burning; a small stone castle with two towers and a gate; the dark mouth of a cave in a rocky hillside.
Row 2: a wooden jetty on posts with a small rowing boat tied to it; a crumbling overgrown stone ruin with broken arches; a small columned temple of pale stone with a domed roof, no religious symbols.
Row 3: a village smithy with an open forge, anvil and chimney smoke; a small shop with a striped awning, crates and a hanging sign without text; a cosy timber inn with a lit window and a sign without text.
```

### Plekken, vel B (`art/ruw/vel18_zwart.jpeg`, 3×3)

Zelfde prompt, alleen de rijen anders:

```text
Row 1: a tall round stone wizard's tower; a wooden windmill with cloth sails; a stone water well with a small roof and a bucket.
Row 2: a camp of two canvas tents with bedrolls; the timber-framed entrance of a mine in a rock face, with a cart on rails; an arched stone bridge over a small stream.
Row 3: a circle of tall standing stones with carved runes; a lone huge old oak tree; a wooden watchtower on stilts with a ladder.
```

### Buit op de grond

Hiervoor is geen nieuw beeld nodig: `icoon/buidel` (vel 2), eventueel met een stapeltje voorwerpen erbij.
