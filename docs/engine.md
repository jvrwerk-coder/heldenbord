# Engine-ontwerp: Heldenbord d20 (voorstel, 13 december 2026)

> **Status: voorstel.** Dit is nog niet besloten. Waar dit ontwerp een regel uit CLAUDE.md §5 of het prototype verandert, staat dat in §13 als vraag. Pas na jouw akkoord komt het in CLAUDE.md.

Dit document ontwerpt de engine onder Heldenbord: een **kern** die voor elke regelset hetzelfde is, plus een eerste regelset **"Heldenbord d20"**, afgeleid van D&D (5e-stijl), maar kleiner en met getallen die een kind van 8 kan volgen. Het ontwerp ondersteunt alles wat tot nu toe besloten is:

- de kaartentafel;
- de grimoire;
- leven- en manabalken;
- de gordel met dranken;
- de MM7-rugzak;
- monsters bijplaatsen, zelf maken en per foto toevoegen;
- afstanden uit kunnen zetten, met uitwijken;
- Terug en het logboek;
- "flexibel boven streng".

---

## 1. Grondslagen

Zes regels sturen alles.

1. **Reken, overschrijf nooit** (CLAUDE.md §5.2): afgeleide waarden komen altijd uit *formule + effecten*. Alleen hulpbronnen (leven, mana), voorraden (goud, XP) en de inventaris zijn opgeslagen toestand.
2. **Alles is een opdracht.** Elke verandering, ook een handmatige aanpassing door de spelleider, is een *opdracht* die *gebeurtenissen* oplevert. De stand is wat je krijgt door alle gebeurtenissen af te spelen (event sourcing).
   - **Terug** = de laatste opdracht weghalen en opnieuw afspelen.
   - Het **logboek** = elke gebeurtenis als zin.
3. **Data, geen code.** Effecten, acties, spreuken, voorwerpen, talenten, monsters, klassen, rassen én de formules zijn JSON. Wat een actie *doet*, is een lijstje **bouwstenen** (§7). Een bouwsteen is code; de combinatie is data. De `run: (e, t) => …`-functies uit het prototype verdwijnen.
4. **De tafel beslist, de app rekent.** De app vraagt, stelt voor en rekent, maar verbiedt bijna niets.
   - Doelwit, bereik en wie naast wie staat, kiezen de spelers.
   - Elke worp mag zelf gegooid worden.
   - Elke waarde mag worden aangepast.
   - Waar een regel "nee" zou zeggen, zegt de engine "dit kan eigenlijk niet: toch doen?" (een **waarschuwing**, geen weigering).
5. **Deterministisch.** Er is één random-generator met seed. Elke worp wordt *als uitkomst* in de gebeurtenis opgeslagen, zodat afspelen na Terug precies dezelfde worpen geeft.
6. **Geen DOM, geen tijd.** De kern is pure TypeScript: geen `Date.now()`, geen `Math.random()`, geen opslag. Daardoor kan dezelfde kern later ook onder de tekst-RPG met AI-verteller draaien.

---

## 2. Lagen

```
┌──────────────────────────────────────────────────────────────┐
│ Interface (Preact/Svelte)  — toont, vertaalt gebaren naar     │
│                               opdrachten, leest uitleg        │
├──────────────────────────────────────────────────────────────┤
│ Spel (sessie)   opdracht → valideren → gebeurtenissen →       │
│                 toepassen → stand · Terug · logboek · opslaan │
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
  spel/        sessie.ts  opdrachten.ts  gebeurtenissen.ts  terug.ts  logboek.ts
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
| Behendigheid | `beh` | afstandsaanval, verdediging, uitwijken, initiatief |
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
| `initiatief` | `beh` | −2–10 |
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
  "mods": [ { "doel": "verdediging", "op": "add", "v": 2, "als": { "aanval": "melee" } } ],
  "medaillon": "uitwijken" }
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
- **Voordeel / nadeel** (D&D): gooi twee keer, de hoogste of de laagste telt. Voordeel en nadeel heffen elkaar op; meer dan één van een soort telt niet extra.
  - Het talent "Twee kansen" wordt *voordeel op aanvallen*. Dat is hetzelfde gedrag als nu.
  - De HUD toont dan twee dobbelstenen, met de niet-tellende vaag.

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

### 5.4 Zelf gooien

Elke worp kan als **getal van buiten** binnenkomen ("vasthouden = zelf gegooid getal kiezen"). De opdracht draagt dan `worp: 14` en de rng wordt overgeslagen. Het logboek zegt "gooide zelf 14".

### 5.5 Uitwijken (CLAUDE.md §5.13)

- Een actie met tag `afstand`, zoals een boog, gooien of een spreuk op afstand, voegt na afloop bij de aanvaller het effect `uitwijken` toe, met duur tot de eigen volgende beurt.
- Twee varianten liggen klaar als regelset-instelling:
  - **A (aanbevolen): nadeel** voor een melee-aanval op een uitwijkende held. Er hoeft geen getal getuned te worden, en het is te zien als twee dobbelstenen waarvan de laagste telt.
  - **B: +N verdediging** tegen melee, zoals het voorbeeld in §4.2.
- Of uitwijken ook geldt als *afstanden aan* staat, is een instelling (`uitwijken: "altijd" | "alleenZonderAfstanden"`).

---

## 6. Ronde, beurt en acties

### 6.1 Beurtvolgorde (strategy)

- **Standaard: vast**, zoals nu. Helden, elk direct gevolgd door zijn familiar, dan monsters.
- **Optie: initiatief** (D&D). Iedereen gooit `d20 + initiatief` bij het begin van een gevecht.
- **Bijplaatsen** (CLAUDE.md §5.12): een nieuw monster komt in de *lopende* ronde achteraan de monsterbeurten. De volgorde is een lijst die tijdens de ronde mag groeien. Wie verslagen of weggehaald is, wordt overgeslagen.

### 6.2 Wat een beurt geeft

De regelset bepaalt het budget per beurt:

- `actie: 1`;
- `lopen: snelheid` (alleen getoond als afstanden aan staan);
- `drinken: onbeperkt`, ook buiten de beurt;
- `geven: onbeperkt`.

Het budget is een **advies**: na de ene actie blijven de kaarten kiesbaar, met de waarschuwing "je hebt je actie al gebruikt: toch?". Zo hindert de app het tafelspel niet.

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
- **Manakosten**: is er te weinig mana, dan geeft de engine een waarschuwing, geen verbod. De spelleider mag het toch toestaan; de balk gaat dan niet onder 0.

---

## 8. Inventaris: MM7-raster, uitrusting, gordel, groepskist

### 8.1 Rugzakraster

- Elke held heeft een raster: standaard **8 × 5 = 40 vakken**, ingesteld door de regelset.
- Een voorwerp heeft een **vorm** `b × h`: zwaard 1 × 3, schild 2 × 2, drank 1 × 1. Draaien mag (`draaibaar`, standaard ja).
- Opgeslagen per voorwerp: `{ item, x, y, gedraaid, aantal }`. Stapelen kan alleen bij items met `stapel > 1`, bijvoorbeeld pijlen.
- `pastOp(raster, vorm, x, y)` en `eersteVrijePlek(raster, vorm)` zijn pure functies. De HUD gebruikt ze voor de stippellijn "hier past het".
- **Vol = niet weigeren** ("flexibel boven streng"). Wat niet past, gaat naar de **groepskist**: een onbeperkte, gedeelde lijst onder de spelleider. Er raakt dus nooit iets kwijt. Buit gaat naar de held bij wie het past, anders naar de kist.

### 8.2 Uitrusting

Uitrusting werkt zoals in §5.10: vier plekken die een blijvend effect geven met bron `slot:<plek>`. Afdoen zet het voorwerp op de eerste vrije plek in het raster, of anders in de groepskist.

### 8.3 Gordel

- Vier vakken per held. Een vak *verwijst* naar een item-soort uit de eigen rugzak; het item zelf blijft in het raster.
  - Het getal in het gordelvak is het aantal van die soort in de rugzak.
  - Is het op, dan blijft het vak vaag staan.
- Alleen items met tag `drank` mogen erin. De regelset kan die tag-lijst uitbreiden.
- "Twee keer tikken drinkt" wordt de opdracht `Gebruik { held, item }`. Het telt niet als actie.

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

In de monsterbeurt vraagt de app "Wie kan hij raken?"; de spelers kiezen een doelwit of Niemand. Met afstanden uit valt "loopt N vakjes" weg uit de zin; de zinnen komen uit `zinnen.nl.json`, met en zonder afstand.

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

## 11. Spel: opdrachten, gebeurtenissen, Terug en logboek

### 11.1 Opdrachten (wat de interface stuurt)

```
StartGevecht · Actie {wie, actie, doelwit?, worp?} · Gebruik {wie, item, doelwit?}
BeurtKlaar · PlaatsMonster {soort|sjabloon, aantal, foto?} · HaalWeg {wezen}
Verplaats {item, naar: raster|gordel|uitrusting|held|kist|toonbank} · Koop · Verkoop
KiesTalent · GoedIdee {held} · DoelBereikt · GeefBuit · Pas aan {wezen, waarde, nieuw}
ZetInstelling {afstanden|tempo|…}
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

"Pas aan" (heldenboek → waarden, monster aanpassen) wordt nooit een overschreven getal.

- Bij een afgeleide waarde wordt het een **blijvend effect** met bron `handmatig`, als `set` of `add`. In de uitleg staat dan "door jullie aangepast" en het is weer weg te halen.
- Bij een hulpbron (leven nu) wordt het een gebeurtenis `zet`.

### 11.4 Logboek

- Elke gebeurtenis heeft een **zinsjabloon** in `zinnen.nl.json`, bijvoorbeeld: `"{wie} schiet op {op}: {d20} + {bonus} = {totaal} tegen {tegen}, raak. {op} verliest {hoeveel} leven."`
- Eén opdracht wordt één alinea in het logboek ("het avontuur in zinnen").
- Het logboek is dus geen aparte opslag maar een *weergave* van de gebeurtenissen.
- Andere weergaven van dezelfde gebeurtenissen:
  - **de hand** in de kaartentafel: de laatst gesproken spreuken van de held, plus zijn vaste acties;
  - **meesterschap**: het aantal treffers per wapen;
  - **net verloren** op de balk.

### 11.5 Opslaan

- De stand op schijf bestaat uit `{ versie, regelset, seed, contentversie, snapshot, opdrachten[], gebeurtenissen[] }` in IndexedDB.
- Export is hetzelfde bestand, als JSON.
- Een `versie` en migratiefuncties zorgen dat oude saves blijven laden.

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
  zinnen: Zinnen;                      // logboek, monsterbeurt, waarschuwingen
}

interface Beslisser {
  aanval(p: Poging, ctx: Context, rng: Rng): Uitkomst;      // worp + uitleg
  weerstand(p: Poging, ctx: Context, rng: Rng): Uitkomst;
  schade(s: SchadeFormule, ctx: Context, rng: Rng): Schade;
}
```

Een tweede regelset, zoals Gloomhaven met kaarten of Fallout met percentages, vervangt de beslisser, de formules en de hulpbronnen, en houdt de kern, het spel en de content-machinerie.

---

## 13. Wat dit verandert: jouw akkoord nodig

| # | Verandering | Nu | Voorstel |
| --- | --- | --- | --- |
| 1 | Waarden | vijf vaste waarden (hartjes, kracht, verdediging, snelheid, vermindering) | zes attributen + afgeleide waarden via formules |
| 2 | Hartjes | max 1–30 | `leven` met formule; grens 1–80 |
| 3 | Mana | bestaat niet | hulpbron met formule; herstel per beurt; spreuken kosten mana |
| 4 | Aanval | d20 + kracht ≥ 10 + verdediging | d20 + (attribuut + vaardigheid) ≥ verdediging (= 10 + beh + harnas); voor kinderen hetzelfde gevoel |
| 5 | Een 1 | geen betekenis | altijd mis (instelbaar) |
| 6 | Bevriezen, kikker, gif | lukt altijd (behalve tijdens weerstand) | weerstandsworp (instelbaar; uit = zoals nu) |
| 7 | Twee kansen | eigen regel | wordt "voordeel", dezelfde uitkomst |
| 8 | Rugzak | max 8 voorwerpen, vol = weigeren | raster 40 vakken met vormen; vol = groepskist |
| 9 | Beurt | één actie (hard) | één actie als advies, met waarschuwing |
| 10 | Uitwijken | n.v.t. | na afstandsaanval: nadeel voor melee tegen jou, tot je volgende beurt |
| 11 | Talent-upgrades | code (`e.upg`) | patches op actiedata |
| 12 | Handmatig aanpassen | overschrijft | blijvend effect `handmatig` |

**Wat gelijk blijft:**
- het effectensysteem en de rekenvolgorde;
- weerstand na een hard effect;
- de grenzen-gedachte;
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
15. Mana: spreuk kost 2; bij 1 mana komt er een waarschuwing en gaat het met akkoord toch, waarbij de balk op 0 blijft; herstel bij het begin van de eigen beurt.
16. Voordeel + nadeel heffen elkaar op; twee keer voordeel telt als één.
17. Uitwijken: na een boogschot geeft een melee-aanval op de schutter nadeel, een afstandsaanval niet; het effect is weg bij het begin van zijn volgende beurt.
18. Afstanden uit: de monsterbeurtzin bevat geen vakjes; uitwijken volgt de instelling.
19. Weerstandsworp: ijs met `weerstandsworp: false` werkt zoals nu.
20. Raster: een zwaard van 1 × 3 past niet in een gat van 1 × 2, gedraaid wel waar dat kan; vol → groepskist.
21. Gordel: drinken via een gordelvak haalt één drank uit het raster; het vak blijft vaag als de drank op is.
22. Terug: actie met worp → Terug → stand is identiek (diep gelijk); opnieuw afspelen geeft dezelfde worpen.
23. Logboek: elke gebeurtenissoort heeft een zin; geen ontbrekende sjablonen.
24. Monster bijplaatsen midden in de ronde: het komt achteraan deze ronde.
25. Zelfgemaakt monster met alleen een naam: krijgt het sjabloon "gewoon".
26. Handmatig aanpassen is weg te halen en staat in de uitleg.
27. Formulevalidator: een cirkel (`a` hangt van `b` af, `b` van `a`) wordt bij het laden geweigerd, met een Nederlandse foutmelding.

---

## 15. Volgorde van bouwen (past in fase 1 en 3)

1. `kern/` met effecten, rekenvolgorde, formules, hulpbronnen en uitleg, plus de tests 1–6, 12–14 en 27.
2. `spel/`: opdrachten, gebeurtenissen, Terug en logboek (tests 22, 23, 26).
3. `regelsets/d20`: beslisser, beurtvolgorde, progressie en gedrag (tests 7–9, 11, 15–19, 24, 25).
4. Inventaris: raster, uitrusting, gordel en groepskist (tests 10, 20, 21).
5. `content/`: de prototype-content omzetten naar JSON, met schema's en validatie.
