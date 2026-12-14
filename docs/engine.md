# Engine-ontwerp: Heldenbord d20 (13 december 2026)

> **Status:** de besluiten van 13 december staan al in CLAUDE.md (§1, §5.7, §5.10, §5.13, §5.14): alleen encounters, onzichtbare worpen, uitwijken vanzelf, geen spreuk zonder mana, één actie vast, beurtvolgorde op aanvalssnelheid, volle rugzak weigert. De rest van dit ontwerp is nog een voorstel; de open punten staan in §13.

Dit document ontwerpt de engine onder Heldenbord: een **kern** die voor elke regelset hetzelfde is, plus een eerste regelset **"Heldenbord d20"**, afgeleid van D&D (5e-stijl), maar kleiner en met getallen die een kind van 8 kan volgen.

**Reikwijdte: alleen encounters.** De engine doet gevechten: wie er meedoet, beurten, acties, spreuken, dranken, effecten, schade, buit en XP. Wat helden van gevecht naar gevecht meenemen (waarden, uitrusting, rugzak, gordel, XP, niveau, talenten) is de *invoer en uitvoer* van een encounter. Het verhaal maken de spelers: de engine kent geen avonturen, plaatsen, opdrachten of personages buiten het gevecht. Een verhaalengine kan later bovenop deze kern; daar houdt het ontwerp rekening mee, maar het bouwt er niets voor.

Het ontwerp ondersteunt wat tot nu toe besloten is:

- de kaartentafel en de grimoire;
- leven- en manabalken;
- de gordel met dranken en de MM7-rugzak;
- monsters bijplaatsen, zelf maken en per foto toevoegen;
- afstanden uit kunnen zetten, met uitwijken;
- Terug en het gevechtslog.

---

## 1. Grondslagen

1. **Reken, overschrijf nooit** (CLAUDE.md §5.2): afgeleide waarden komen altijd uit *formule + effecten*. Alleen hulpbronnen (leven, mana), voorraden (goud, XP) en de inventaris zijn opgeslagen toestand.
2. **Binnen een encounter is alles een opdracht.** Elke verandering in een gevecht is een *opdracht* die *gebeurtenissen* oplevert; de gevechtsstand is wat je krijgt door ze af te spelen.
   - **Terug** = de laatste opdracht weghalen en de rest van dit gevecht opnieuw afspelen.
   - Het **gevechtslog** = elke gebeurtenis als zin.
   - Buiten een gevecht (winkel, heldenboek, niveau omhoog) is er geen geschiedenis: dat zijn gewone bewerkingen op de heldenstand.
3. **Data, geen code.** Effecten, acties, spreuken, voorwerpen, talenten, monsters, klassen, rassen én de formules zijn JSON. Wat een actie *doet*, is een lijstje **bouwstenen** (§7). De `run: (e, t) => …`-functies uit het prototype verdwijnen.
4. **Vaste spelregels, vrije tafel.** De engine houdt zich aan een paar harde regels: één actie per beurt, geen spreuk zonder mana, een volle rugzak weigert. Waar de *tafel* beslist (doelwit, bereik, wie naast wie staat, monsters bijplaatsen, waarden aanpassen), vraagt de app of volgt hij, maar verbiedt hij niets.
5. **Onzichtbaar en deterministisch.** De engine gooit zelf, met één random-generator met seed. De worpen zie je niet. Elke worp wordt wel *als uitkomst* in de gebeurtenis bewaard, zodat Terug precies hetzelfde gevecht teruggeeft, en tests reproduceerbaar zijn.
6. **Geen DOM, geen tijd.** De kern is pure TypeScript: geen `Date.now()`, geen `Math.random()`, geen opslag. Dezelfde kern kan later onder de tekst-RPG of een verhaalengine draaien.

---

## 2. Lagen

```
┌──────────────────────────────────────────────────────────────┐
│ Interface (Preact/Svelte)  — toont, vertaalt gebaren naar     │
│                               opdrachten, leest uitleg        │
├──────────────────────────────────────────────────────────────┤
│ Encounter       opdracht → valideren → gebeurtenissen →       │
│                 toepassen → stand · Terug · gevechtslog       │
├──────────────────────────────────────────────────────────────┤
│ Regelset "d20"  formules · beslisser · beurtvolgorde ·        │
│ (verwisselbaar) progressie · monstergedrag · inventaris-vorm  │
├──────────────────────────────────────────────────────────────┤
│ Kern            wezens · effecten + rekenvolgorde · bouw-     │
│                 stenen · hulpbronnen · rondes/duur · rng      │
├──────────────────────────────────────────────────────────────┤
│ Content (JSON)  klassen, rassen, monsters, spreuken, scholen, │
│                 voorwerpen, talenten, effecten — gevalideerd  │
└──────────────────────────────────────────────────────────────┘
```

Mappen (TypeScript-pakket `@heldenbord/engine`):

```
engine/
  kern/        wezen.ts  effect.ts  bereken.ts  formule.ts  hulpbron.ts
               bouwstenen.ts  ronde.ts  rng.ts  inventaris.ts  uitleg.ts
  encounter/   encounter.ts  opdrachten.ts  gebeurtenissen.ts  terug.ts  log.ts
  helden/      heldenstand.ts  winkel.ts  niveau.ts   (buiten het gevecht, zonder geschiedenis)
  regelsets/
    d20/       regelset.ts  formules.json  beslisser.ts  progressie.ts
               gedrag.ts  zinnen.nl.json
  content/     schema/*.json  laden.ts  valideren.ts  standaard/*.json
  test/
```

---

## 3. Waarden: attributen, afgeleide waarden, hulpbronnen

### 3.1 Zes attributen, als kleine getallen

Zoals in D&D zijn er zes attributen, maar we slaan direct de *bonus* op (−1 tot +5), dus niet de 3–18-score met omrekentabel.

| Attribuut | Code | Gebruikt voor |
| --- | --- | --- |
| Kracht | `kra` | melee-aanval en -schade, dragen |
| Behendigheid | `beh` | afstandsaanval, verdediging, aanvalssnelheid |
| Uithouding | `uit` | leven, weerstaan van gif/kou |
| Verstand | `ver` | spreukaanval, mana |
| Wijsheid | `wij` | manaherstel, weerstaan van betovering |
| Uitstraling | `uis` | winkelprijzen, kalmeren, sommige talenten |

De lijst attributen is **data van de regelset**. Een Fallout-regelset kan S.P.E.C.I.A.L. gebruiken zonder de kern te raken. De HUD toont alleen de attributen die een held echt gebruikt.

### 3.2 Afgeleide waarden: formules als data

Elke afgeleide waarde heeft in de regelset een **formule**. De formule levert de *basis*; daarna gaan de effecten eroverheen (§4). Formules zijn een kleine, veilige rekentaal: geen `eval`, maar een eigen parser met `+ − × ÷`, `min`, `max`, `afrond`, `omlaag`, en namen uit het wezen, zijn klasse en zijn ras.

Eerste gok voor "Heldenbord d20". De getallen zijn vulling, zoals afgesproken.

| Waarde | Formule (basis) | Grenzen |
| --- | --- | --- |
| `leven.max` | `ras.leven + klasse.leven + 2×uit + (niveau−1) × (klasse.levenGroei + uit)` | 1–80 |
| `mana.max` | `klasse.mana + 2×ver + (niveau−1) × klasse.manaGroei` | 0–60 |
| `mana.herstel` | `1 + omlaag(wij ÷ 2)` per ronde | 0–6 |
| `vaardigheid` | `2 + omlaag((niveau−1) ÷ 4)`: D&D-proficiency, +2 t/m +4 | 0–6 |
| `aanval.melee` | `kra + vaardigheid` | −2–12 |
| `aanval.afstand` | `beh + vaardigheid` | −2–12 |
| `aanval.spreuk` | `ver + vaardigheid` | −2–12 |
| `verdediging` | `10 + beh` (harnas en schild komen als effect) | 5–25 |
| `spreukmoeilijkheid` | `8 + ver + vaardigheid`: het getal dat een doelwit moet halen om te weerstaan | 5–25 |
| `snelheid` | `ras.snelheid` (vakjes) | 0–8 |
| `aanvalssnelheid` | `beh + wapen.snelheid` (dolk +2, zwaard 0, strijdbijl −2, staf 0); bepaalt de beurtvolgorde (§6.1) | −5–15 |
| `schadevermindering` | `0` (alleen via effecten) | 0–0,9 |

- **Klasse** en **ras** zijn data. Voorbeelden:
  - tovenaar: leven 4, levenGroei 2, mana 6, manaGroei 2;
  - strijder: leven 10, levenGroei 5, mana 0;
  - mens: leven 2, snelheid 6;
  - dwerg: leven 4, snelheid 5, +1 uit.
- De formule wordt deel van de **uitleg** (§4.3): "leven 18 = mens 2 · tovenaar 4 · uithouding 2×2 · niveau 3 (2+2)×2 · Taai +2".
- Een zelfgemaakt monster heeft géén formules nodig: daar *zijn* de ingevulde waarden de basis (zie §9.2).

### 3.3 Hulpbronnen: leven, mana (en later meer)

Een **hulpbron** is een opgeslagen huidige waarde met een berekend maximum. De kern kent het begrip en de regelset benoemt ze: `leven` en `mana`. Een Fallout-regelset kan `actiepunten` toevoegen, een Gloomhaven-regelset kan het vervangen door kaarten.

- `nu` wordt opgeslagen; `max` wordt berekend.
- Daalt het maximum (een effect loopt af), dan wordt `nu` begrensd tot het nieuwe maximum. Stijgt het maximum, dan blijft `nu` gelijk. Er is één uitzondering: het niveau-maximum geeft het verschil er direct bij (zoals nu bij +1 hartje).
- **Net verloren**: elke schade-gebeurtenis bewaart `voor` en `na`, zodat de HUD het lichte stukje van de balk kan tekenen zonder eigen geheugen.
- Leven 0 ⇒ toestand `verslagen` (geen dood, CLAUDE.md §2). Genezing of een drank maakt de held weer wakker.

---

## 4. Effecten (ongewijzigd principe, uitgebreid)

Het effectensysteem uit CLAUDE.md §5.3–5.6 blijft precies zoals het is:

- `set`, `add`, `mul` per groep, `reduce` op restant, `state`;
- dezelfde rekenvolgorde;
- stapelregels;
- harde toestanden met 2 rondes weerstand.

Er komen vier uitbreidingen bij.

### 4.1 Doelen van een modificatie

Een modificatie kan richten op:

- een attribuut (`kra`);
- een afgeleide waarde (`verdediging`);
- het maximum van een hulpbron (`leven.max`);
- een **gelegenheidswaarde** (§4.2).

Een effect op `uit` werkt dus vanzelf door in `leven.max`. Dat volgt uit "reken, overschrijf nooit".

**Rekenvolgorde over waarden heen:** eerst attributen (formule → effecten → grenzen), dan afgeleide waarden (formule met de *berekende* attributen → effecten → grenzen). Cirkels zijn verboden; de validator controleert dat bij het laden.

### 4.2 Voorwaardelijke modificaties (`als`)

Sommige effecten gelden alleen in een bepaalde situatie. Een modificatie krijgt dan een `als`, die wordt getoetst tegen de **context** van een poging:

```json
{ "id": "uitwijken", "naam": "Uitwijken", "duur": { "tot": "eigenBeurt" }, "stapel": "ververs",
  "mods": [ { "doel": "verdediging", "op": "add", "v": 2, "als": { "aanval": "melee" } } ] }
```

- Contextsleutels: `aanval` (`melee`/`afstand`/`spreuk`), `school`, `bron`, `doelwitKant`, `tags` van het wapen.
- Zonder context (het Waarden-tabblad) tonen we de voorwaardelijke modificatie apart: "+2 verdediging tegen melee".

### 4.3 Uitleg blijft heilig

Elke berekening levert `{ waarde, regels: [{ tekst, bijdrage, bron }] }`. Daar komen de uitleg in het tabblad Waarden, de tooltip bij een balk en de regel onder een worp uit ("14 + 3 = 17 tegen 15: raak").

### 4.4 Duur in vier smaken

| Duur | Betekenis |
| --- | --- |
| `{ "rondes": 3 }` | zoals nu: telt af bij de rondetick |
| `{ "tot": "eigenBeurt" }` | verdwijnt aan het begin van de volgende beurt van de *drager* (nodig voor uitwijken) |
| `{ "tot": "eindeGevecht" }` | verdwijnt als de spelleider het gevecht afsluit of de laatste vijand weg is |
| geen | blijvend (uitrusting, talenten, niveaus) |

---

## 5. Beslissen: de d20-beslisser

De beslisser is een **strategy** (CLAUDE.md §4). Hij krijgt een *poging* en geeft een *uitkomst* met uitleg. Zo werkt hij in "Heldenbord d20".

### 5.1 Aanvalsworp

`d20 + aanval.<soort>` ≥ `verdediging` van het doelwit (inclusief voorwaardelijke modificaties voor deze soort aanval).

- **20** = superworp: altijd raak, dubbele schade (zoals nu).
- **1** = altijd mis (nieuw, D&D; zie §13).
- **Voordeel / nadeel** (D&D): de engine gooit twee keer, de hoogste of de laagste telt. Voordeel en nadeel heffen elkaar op; meer dan één van een soort telt niet extra. Het talent "Twee kansen" wordt *voordeel op aanvallen*: hetzelfde gedrag als nu.
- **Niets ervan is te zien.** De interface krijgt alleen de uitkomst: `raak`, `mis`, `superworp`, `ontweken`, met hooguit een klein symbool.

### 5.2 Weerstandsworp (D&D "saving throw")

Voor effecten die geen aanval zijn, zoals bevriezen, vergif en kikker:

- het doelwit gooit `d20 + <attribuut>` tegen `spreukmoeilijkheid` van de bron;
- welk attribuut, staat in de spreukdata: IJs → `uit`, Kikker → `wij`.

Het verschil met de huidige regels: bevriezen lukt nu altijd, behalve tijdens weerstand. Met een weerstandsworp is het een kans. Die keuze staat in §13. Als de regelset `weerstandsworp: false` zet, werkt het precies als nu.

### 5.3 Schade

- Schade is een **schadeformule**: een vast getal (`2`) of dobbelstenen (`1d6`), plus optioneel een attribuut (`+kra`).
  - Standaard gebruiken we **vaste getallen**: snel aan tafel, zoals het prototype.
  - Dobbelstenen kunnen per wapen in de data.
- Dan: × 2 bij een superworp, + meesterschap, × (1 − schadevermindering), afgerond, minimaal 1 (zoals nu).
- **Schadesoorten** (`vuur`, `kou`, `gif`, `fysiek`) zijn tags. Effecten kunnen daarop `reduce` of `zwak` geven. Daar komt de **zwakke plek** uit het invulscherm terecht: "zwak voor vuur" = dubbele vuurschade.

### 5.4 Onzichtbare worpen

- Er is geen worpscherm en geen "zelf gooien" meer (het worp-vel in `schermen.html` vervalt).
- Een gebeurtenis bewaart de getallen wel (`d20`, `bonus`, `tegen`), voor Terug, voor tests en voor het tabblad Waarden van een ontwikkelaar. De gewone interface en het gevechtslog tonen alleen de uitkomst: "Uil schiet op Trol 1: raak, 2 schade."

### 5.5 Uitwijken (CLAUDE.md §5.13)

- Een actie met tag `afstand` (boog, gooien, spreuk op afstand) geeft de aanvaller na afloop vanzelf het effect `uitwijken`, met duur tot zijn eigen volgende beurt. Er is geen knop en geen medaillon.
- Een melee-aanval op hem krijgt **nadeel** (aanbevolen; de regelset kan ook "+N verdediging" kiezen).
- Mist de aanval *door* het uitwijken (de hoogste van de twee worpen was raak geweest), dan zegt de HUD "Uil ontwijkt Trol 1". Anders gewoon "mis".
- Of uitwijken ook geldt als *afstanden aan* staat, is een instelling (`uitwijkenAls: "altijd" | "alleenZonderAfstanden"`).

---

## 6. Ronde, beurt en acties

### 6.1 Beurtvolgorde: aanvalssnelheid

- Aan het begin van elke ronde sorteert de engine alle wezens die meedoen op **aanvalssnelheid** (§3.2), hoogste eerst. Omdat het een afgeleide waarde is, tellen wapen, versnellen, bevroren en talenten vanzelf mee.
- Gelijke snelheid: helden voor monsters; daarna een vaste, stabiele volgorde (volgorde van binnenkomst). Geen dobbelsteen.
- Een familiar heeft zijn eigen aanvalssnelheid en dus zijn eigen plek.
- **Bijplaatsen** (CLAUDE.md §5.12): een nieuw monster speelt nog deze ronde, op zijn plek tussen wie nog niet aan de beurt was. Wie verslagen of weggehaald is, wordt overgeslagen.
- De beurtvolgorde in de middenlijn toont de volgorde van deze ronde.
- De beurtvolgorde blijft een *strategy*, zodat een andere regelset het anders kan doen.

### 6.2 Wat een beurt geeft

- **Eén actie, vast.** Na de actie zijn de actiekaarten vaag tot de volgende beurt.
- **Lopen** tot `snelheid` vakjes, aan tafel (alleen getoond als afstanden aan staan).
- **Drinken** (gordel of rugzak) en **geven** mogen altijd, ook buiten de beurt, en kosten geen actie. Gooien (een bom, een pijl) kost wel je actie.

### 6.3 Rondetick

De rondetick werkt zoals in §5.7, met één toevoeging: **mana herstel** (`+mana.herstel`) bij het begin van de eigen beurt. Duur `tot: eigenBeurt` loopt ook op dat moment af.

---

## 7. Bouwstenen: wat acties, spreuken, dranken en voorwerpen doen

Een actie is data: wie (doelwit), wat kost het, welke poging, en een lijst bouwstenen bij *raak* / *mis* / *altijd*.

```json
{ "id": "ijs", "naam": "IJs", "soort": "spreuk", "school": "ijs", "sigil": "ijs.svg",
  "doelwit": "ieder", "kost": { "mana": 2 }, "bereik": 4, "tags": ["afstand", "kou"],
  "poging": { "weerstand": "uit" },
  "bijMislukt": [ { "effect": "ijs", "rondes": 2 } ],
  "uitleg": "bevriest 2 rondes" }
```

Hier is "bijMislukt" = het doelwit weerstond niet.

| Bouwsteen | Doet |
| --- | --- |
| `schade` | schadeformule + soort → leven omlaag |
| `herstel` | hulpbron omhoog (`leven`, `mana`), tot het maximum |
| `effect` | effect toevoegen (met optioneel afwijkende duur) |
| `weghalen` | effect(en) weghalen, op id of op toestand (vuur haalt `bevroren` weg → weerstand) |
| `oproepen` | familiar of monster op tafel zetten |
| `verplaats` | alleen een zin aan tafel ("zet hem tot 4 vakjes verder"); de app tekent geen veld |
| `geef` | voorwerp of goud naar een wezen |
| `zin` | een vrije zin in het logboek |

- **Upgrades van talenten** (Heet vuur, Diepvries) zijn **patches op actiedata**: `{"actie": "vuur", "zet": {"schade": 3}}`. Ze zijn geen code meer zoals `e.upg.vuur`.
- **Dranken** zijn voorwerpen met `gebruik: [ {herstel: leven, hoeveel: "2"} ]` en een tag `drank` (voor de gordel). Klein, gewoon en groot zijn drie data-items met dezelfde flesvorm × kleur.
- **Manakosten**: te weinig mana = de spreuk **kan niet**. De kaart in de hand en de sigil in het grimoire zijn dan vaag; twee keer tikken doet niets.

---

## 8. Inventaris: MM7-raster, uitrusting, gordel

### 8.1 Rugzakraster

- Elke held heeft een raster: standaard **8 × 5 = 40 vakken**, ingesteld door de regelset.
- Een voorwerp heeft een **vorm** `b × h`: zwaard 1 × 3, schild 2 × 2, drank 1 × 1. Draaien mag (`draaibaar`, standaard ja).
- Opgeslagen per voorwerp: `{ item, x, y, gedraaid, aantal }`. Stapelen kan alleen bij items met `stapel > 1`, bijvoorbeeld pijlen.
- `pastOp(raster, vorm, x, y)` en `eersteVrijePlek(raster, vorm)` zijn pure functies. De HUD gebruikt ze voor de stippellijn "hier past het".
- **Past het niet, dan weigert de rugzak**, met een melding ("Past niet in de rugzak van Uil").
- **Buit** gaat naar de held bij wie het past (de leegste eerst). Past het bij niemand, dan blijft het op het buitscherm liggen tot iemand ruimte maakt; wat bij het sluiten van het buitscherm nog ligt, blijft achter.

### 8.2 Uitrusting

Uitrusting werkt zoals in §5.10: zes plekken (wapen, andere hand, hoofd, lichaam, voeten, sieraad; besloten 14 december 2026, zie `docs/armory.md` §12) die een blijvend effect geven met bron `slot:<plek>`. Afdoen zet het voorwerp op de eerste vrije plek in het raster; is er geen plek, dan weigert het (test 10).

### 8.3 Gordel

- Vier vakken per held. Een vak *verwijst* naar een item-soort uit de eigen rugzak; het item zelf blijft in het raster.
  - Het getal in het gordelvak is het aantal van die soort in de rugzak.
  - Is het op, dan blijft het vak vaag staan.
- Alleen items met tag `drank` mogen erin. De regelset kan die tag-lijst uitbreiden.
- "Tik op de gordel drinkt" wordt de opdracht `Gebruik { held, item }`. Het telt niet als actie.

---

## 9. Monsters

### 9.1 Monster uit de carrousel

Een monster is een wezen met `kant: kwaad` en dezelfde effecten-machinerie. Zijn basis komt uit de monsterdata:

- `leven`, `mana`;
- de aanvalsbonus en `verdediging` direct, zonder attributen. Attributen mogen wel, voor weerstandsworpen; standaard 0;
- `acties`, `xp`, `buit`, `zwak`, `gedrag`.

**Schaling** met het groepsniveau (§5.9) blijft, en wordt formules in de regelset: `leven.max += 2 × (gn − 1)`, `aanval += omlaag((gn − 1) ÷ 2)`.

### 9.2 Zelf maken en foto

Alleen een naam is verplicht. De rest komt uit een **sjabloon**:

| | zwak | gewoon | sterk |
| --- | --- | --- | --- |
| leven | 4 | 8 | 14 |
| aanval | +2 | +4 | +6 |
| verdediging | 11 | 13 | 15 |
| schade | 1 | 2 | 3 |
| xp | 3 | 6 | 10 |

- Kies je "Lijkt op…", dan wordt die soort het sjabloon.
- De foto is een **verwijzing** (`foto: "idb://…"`), nooit de foto zelf in de stand. Zo blijft een export zonder foto's klein en privé.
- "Alleen voor nu" leeft in de sessie; "Bewaren" schrijft het naar de content-bibliotheek.

### 9.3 Monstergedrag (strategy)

Aan het begin van de ronde, of bij het plaatsen, kiest het gedrag per monster een **intentie**: actie, doelwitvoorkeur, en of het loopt. De intentie staat op het bordje boven de kaart.

In de monsterbeurt kiest de engine zelf het doelwit: gewogen loten op woede (wie hem aanviel of raakte, zakt elke ronde) plus een voorkeur voor flink gewonden; `kiesDoelwit` en `doelwitKansen` in `spel.ts`, zie CLAUDE.md §5. Met afstanden uit valt "loopt N vakjes" weg uit de zin; de zinnen komen uit `zinnen.nl.json`, met en zonder afstand.

Het standaardgedrag is data: `{"voorkeur": "dichtstbij" | "zwakste" | "tovenaar", "vlucht": 0.25}`.

---

## 10. Progressie (strategy, d20-variant)

De progressie blijft zoals nu: XP per held, het instelbare tempo, maximaal niveau 10, restant-XP schuift door, 1 van 3 talentkaarten, meesterschap na 10 treffers. Daarbij komt:

- **Niveau omhoog** verandert niets direct: `leven.max` en `mana.max` stijgen vanzelf door de formules. Het verschil wordt bijgevuld.
- **Talentkaarten** kunnen ook **attributen** verhogen: "+1 kracht" (D&D's ability score improvement), met een maximum per kaart.
- **Vaardigheid** stijgt vanzelf met het niveau (formule).
- **Voorwaarden als data**: de functies in het prototype (`req: e => e.acts.includes("vuur")`) worden voorwaarden als data, zoals `{"kent": "vuur"}`, `{"heeftFamiliar": true}`, `{"klasse": "magie"}` of `{"niveau": 3}`, te combineren met `alle`/`een`. Het aanbod van 3 kaarten respecteert klasse, maximum en voorwaarde. Een open keuze blijft staan tot de held kiest ("kiezen mag later").
- **Spreuken leren**: een talentkaart of een spreukrol voegt een spreuk toe aan het grimoire. Een school "kent" de held zodra hij één spreuk ervan kent (dan verschijnt de tab).

---

## 11. Encounter: opdrachten, gebeurtenissen, Terug en gevechtslog

### 11.1 Opdrachten (wat de interface stuurt)

```
StartGevecht · Actie {wie, actie, doelwit?} · Gebruik {wie, item, doelwit?}
BeurtKlaar · PlaatsMonster {soort|sjabloon, aantal, foto?} · HaalWeg {wezen}
Verplaats {item, naar: raster|gordel|uitrusting|held|kist|toonbank} · Koop · Verkoop
KiesTalent · GoedIdee {held} · DoelBereikt · GeefBuit · Pas aan {wezen, waarde, nieuw}
ZetInstelling {afstanden|tempo|…} · EindeGevecht
```

### 11.2 Gebeurtenissen (wat er gebeurde)

Gebeurtenissen zijn klein en feitelijk, met de worpen erin:

```json
{ "t": "worp", "wie": "uil", "d20": [14], "bonus": 5, "tegen": 13, "uitkomst": "raak" }
{ "t": "schade", "op": "trol1", "hoeveel": 2, "soort": "fysiek", "voor": 8, "na": 6 }
{ "t": "effect+", "op": "uil", "effect": "uitwijken", "bron": "boog" }
```

- `toepassen(stand, gebeurtenis) → stand` is de enige plek waar de stand verandert.
- **Terug** gooit de laatste *opdracht* weg, met al zijn gebeurtenissen, en speelt de rest opnieuw af vanaf de laatste **snapshot**. Elke 20 opdrachten wordt een snapshot gemaakt, zodat het snel blijft.
- Terug kan meerdere keren achter elkaar. **Opnieuw** kan zolang er geen nieuwe opdracht is gegeven.

### 11.3 Handmatig aanpassen past in de gouden regel

"Pas aan" (heldenboek → waarden, een monster aanpassen) wordt nooit een overschreven getal, in en buiten een gevecht.

- Bij een afgeleide waarde wordt het een **blijvend effect** met bron `handmatig`, als `set` of `add`. In de uitleg staat dan "door jullie aangepast" en het is weer weg te halen.
- Bij een hulpbron (leven nu) wordt het in een gevecht een gebeurtenis `zet` (dus met Terug), daarbuiten een gewone bewerking.

### 11.4 Gevechtslog

- Elke gebeurtenis heeft een **zinsjabloon** in `zinnen.nl.json`, zonder getallen van worpen: `"{wie} schiet op {op}: raak. {op} verliest {hoeveel} leven."`, `"{op} ontwijkt {wie}."`
- Eén opdracht wordt één alinea. Het log hoort bij één gevecht; er is geen verhaal-logboek (dat maken de spelers).
- Het log is geen aparte opslag maar een *weergave* van de gebeurtenissen. Andere weergaven ervan: **de hand** (laatst gesproken spreuken) en **net verloren** op de balk.

### 11.5 Einde gevecht en opslaan

- **EindeGevecht** (laatste vijand weg, of de spelleider sluit af) zet de uitkomst om naar de **heldenstand**: leven en mana nu, verbruikte dranken, buit, XP, meesterschapstellers (treffers per wapen) en de laatst gesproken spreuken. Effecten met `tot: eindeGevecht` vervallen. Daarna is het gevecht niet meer terug te draaien.
- Op schijf (IndexedDB) staan:
  - de **heldenstand**: helden, inventaris, goud, instellingen;
  - het **lopende gevecht**, als er een is: `{ seed, snapshot, opdrachten[], gebeurtenissen[] }`, zodat je na het sluiten van de app verder kunt;
  - de **content-bibliotheek** (zelf gemaakte monsters, voorwerpen).
- Export en import zijn hetzelfde, als JSON. Een `versie` met migratiefuncties houdt oude saves leesbaar.

---

## 12. Regelset als interface (TypeScript-schets)

```ts
interface Regelset {
  id: string;                          // "d20"
  attributen: AttribuutDef[];          // kra, beh, uit, ver, wij, uis
  hulpbronnen: HulpbronDef[];          // leven, mana
  formules: Record<WaardeId, Formule>; // §3.2, als data
  grenzen: Record<WaardeId, [number, number]>;
  beslisser: Beslisser;                // §5
  beurtvolgorde: Beurtvolgorde;        // §6.1
  beurtbudget: Budget;                 // §6.2
  progressie: Progressie;              // §10
  gedrag: Monstergedrag;               // §9.3
  inventaris: { raster: [8, 5]; gordel: 4; gordelTags: ["drank"] };
  instellingen: { afstanden: boolean; uitwijken: "nadeel" | number;
                  uitwijkenAls: "altijd" | "alleenZonderAfstanden";
                  weerstandsworp: boolean; eenIsMis: boolean; tempo: number };
  // vast in d20, niet instelbaar: 1 actie per beurt, geen spreuk zonder mana,
  // volle rugzak weigert, worpen onzichtbaar
  zinnen: Zinnen;                      // gevechtslog, monsterbeurt, meldingen ("past niet", "te weinig mana")
}

interface Beslisser {
  aanval(p: Poging, ctx: Context, rng: Rng): Uitkomst;      // worp + uitleg
  weerstand(p: Poging, ctx: Context, rng: Rng): Uitkomst;
  schade(s: SchadeFormule, ctx: Context, rng: Rng): Schade;
}
```

Een tweede regelset, zoals Gloomhaven met kaarten of Fallout met percentages, vervangt de beslisser, de formules en de hulpbronnen, en houdt de kern, het spel en de content-machinerie.

---

## 13. Wat dit verandert

**Al besloten (13 december 2026, staat in CLAUDE.md):**

| Onderwerp | Besluit |
| --- | --- |
| Reikwijdte | alleen encounters; het verhaal maken de spelers |
| Worpen | onzichtbaar; hooguit een symbool bij de uitkomst; worpscherm vervalt |
| Uitwijken | vanzelf na een afstandsaanval, alleen gemeld ("Uil ontwijkt Trol 1") |
| Mana | spreuk zonder genoeg mana kan niet |
| Actie | één per beurt, vast |
| Beurtvolgorde | op berekende aanvalssnelheid, elke ronde opnieuw |
| Rugzak | raster van 40 vakken met vormen; vol = weigeren |

**Nog jouw akkoord nodig:**

| # | Verandering | Nu | Voorstel |
| --- | --- | --- | --- |
| 1 | Waarden | vijf vaste waarden (hartjes, kracht, verdediging, snelheid, vermindering) | zes attributen + afgeleide waarden via formules |
| 2 | Leven | max 1–30 hartjes | `leven` met formule; grens 1–80 |
| 3 | Mana-formule | bestaat niet | `mana.max` uit klasse + verstand + niveau; herstel per beurt uit wijsheid |
| 4 | Aanval | d20 + kracht ≥ 10 + verdediging | d20 + (attribuut + vaardigheid) ≥ verdediging (= 10 + beh + harnas) |
| 5 | Een 1 | geen betekenis | altijd mis |
| 6 | Bevriezen, kikker, gif | lukt altijd (behalve tijdens weerstand) | weerstandsworp (instelbaar; uit = zoals nu) |
| 7 | Twee kansen | eigen regel | wordt "voordeel", dezelfde uitkomst |
| 8 | Uitwijken, hoe | — | nadeel voor de melee-aanval (of +N verdediging) |
| 9 | Aanvalssnelheid | — | `beh + wapen.snelheid` (dolk +2, zwaard 0, strijdbijl −2) |
| 10 | Talent-upgrades | code (`e.upg`) | patches op actiedata |
| 11 | Handmatig aanpassen | overschrijft | blijvend effect `handmatig` |
| 12 | Buit die nergens past | naar de leegste rugzak | blijft op het buitscherm tot iemand ruimte maakt; daarna achtergelaten |

**Wat gelijk blijft:**
- het effectensysteem en de rekenvolgorde;
- weerstand na een hard effect;
- superworp = dubbel;
- meesterschap;
- XP, tempo, 1 van 3 talentkaarten;
- monsterschaling;
- goud voor de groep;
- geven mag altijd;
- verslagen in plaats van dood.

---

## 14. Tests (bovenop de 12 uit CLAUDE.md §8)

13. Formule: `leven.max` volgt uit ras + klasse + uithouding + niveau; een effect +1 `uit` verhoogt `leven.max`; de uitleg noemt elk deel.
14. Hulpbron: max daalt onder `nu` → `nu` wordt begrensd; niveau omhoog vult het verschil bij.
15. Mana: spreuk kost 2; bij 1 mana wordt de opdracht geweigerd en verandert er niets; herstel bij het begin van de eigen beurt.
16. Voordeel + nadeel heffen elkaar op; twee keer voordeel telt als één. Tweede actie in dezelfde beurt wordt geweigerd.
17. Uitwijken: na een boogschot geeft een melee-aanval op de schutter nadeel, een afstandsaanval niet; mist hij door het nadeel, dan is de uitkomst `ontweken`; het effect is weg bij het begin van zijn volgende beurt.
18. Afstanden uit: de monsterbeurtzin bevat geen vakjes; uitwijken volgt de instelling.
19. Weerstandsworp: ijs met `weerstandsworp: false` werkt zoals nu.
20. Raster: een zwaard van 1 × 3 past niet in een gat van 1 × 2, gedraaid wel waar dat kan; vol → geweigerd, rugzak ongewijzigd.
21. Gordel: drinken via een gordelvak haalt één drank uit het raster; het vak blijft vaag als de drank op is.
22. Terug: actie met worp → Terug → stand is identiek (diep gelijk); opnieuw afspelen geeft dezelfde worpen.
23. Gevechtslog: elke gebeurtenissoort heeft een zin; geen zin bevat worpgetallen.
24. Beurtvolgorde: gesorteerd op aanvalssnelheid; versnellen verschuift iemand naar voren in de volgende ronde; een bijgeplaatst monster speelt nog deze ronde op zijn plek tussen wie nog niet aan de beurt was.
25. Zelfgemaakt monster met alleen een naam: krijgt het sjabloon "gewoon".
26. Handmatig aanpassen is weg te halen en staat in de uitleg.
27. Formulevalidator: een cirkel (`a` hangt van `b` af, `b` van `a`) wordt bij het laden geweigerd, met een Nederlandse foutmelding.
28. Einde gevecht: leven, mana, buit, XP en meesterschap staan in de heldenstand; `tot: eindeGevecht`-effecten zijn weg; Terug kan niet meer.

---

## 15. Volgorde van bouwen (past in fase 1 en 3)

1. `kern/` met effecten, rekenvolgorde, formules, hulpbronnen en uitleg, plus de tests 1–6, 12–14 en 27.
2. `encounter/` en `helden/`: opdrachten, gebeurtenissen, Terug, gevechtslog en einde gevecht (tests 22, 23, 26, 28).
3. `regelsets/d20`: beslisser, beurtvolgorde, progressie en gedrag (tests 7–9, 11, 15–19, 24, 25).
4. Inventaris: raster, uitrusting en gordel (tests 10, 20, 21).
5. `content/`: de prototype-content omzetten naar JSON, met schema's en validatie.
