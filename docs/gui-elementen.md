# GUI-onderdelen van Heldenbord

Stand: 13 december 2026. Dit is de lijst van wat we moeten bouwen om alle schermen te maken. Het uitgangspunt is: **zoveel mogelijk hergebruik**, en **variatie uit data**, niet uit nieuwe beelden.

- De schermen staan in [`prototype/schermen.html`](../prototype/schermen.html).
- De onderdelen met hun varianten staan in [`prototype/elementen.html`](../prototype/elementen.html).
- Beide worden gemaakt door `bouw-schermen.py` en `bouw-elementen.py`. Per onderdeel is er één bron.

## Drie materialen

| Materiaal | Waarvoor | Hoe |
| --- | --- | --- |
| **Mist** | De ondergrond van elk scherm | Twee lagen ruis die traag drijven, plus een donkere rand. De mist wordt één keer getekend en daarna alleen verschoven. |
| **Perkament** | Alleen kaarten en de grimoire | Ruis voor vezel en vlekken, een verbrande rand en een rafelrand (drie rafelfilters). |
| **Omlijsting** | Al het andere | Een donker vlak met een dunne gouden lijn, een binnenlijn en hoekpunten. Er zijn drie toestanden: gewoon, goud (gekozen) en rood (monster). |

## Eén kaart, vijf soorten

Er is één kaartcomponent. De soort verandert alleen de inkt en de versiering, niet de vorm:

| Soort | Inkt en versiering | Waar |
| --- | --- | --- |
| Monster | rode rand, klauwkrassen in de hoek, intentiebordje erboven | monsterrij, carrousel, monsterbeurt, aanpassen |
| Actie | bruine, kale rand | de hand |
| Spreuk | blauwe dubbele rand, runenregel bovenaan | de hand |
| Talent | gouden dubbele rand, hoekpunten | nieuw niveau, groei |
| Voorwerp | dunne dubbele lijn, klein formaat | rugzak, winkel, buit |

**Variatie zonder extra beelden:** er zijn zes slijtage-sjablonen:
1. schoon
2. koffiekring
3. verbrande onderrand
4. afgescheurde hoek
5. waslek
6. inktvlek

Daarbij komen drie rafelranden. Welke combinatie een kaart krijgt, wordt **vast uit zijn naam berekend**: dezelfde kaart ziet er dus altijd hetzelfde uit, en buren verschillen. Zo zijn er 18 gezichten. De afbeelding op de kaart (het monster, het icoon of de foto) komt daar nog bovenop.

## Grimoire: één generator, eigen bladzijde per school

Elke school is **data** met:
- de tint van het papier en de kleur van de inkt;
- de meetkunde in het midden;
- de **vorm van de sigil-rand**;
- de schikking van de sigils;
- de sporen op de bladzijde.

De generator tekent er een bladzijde van. Een nieuwe school kost dus geen nieuw ontwerp, alleen een rij data en een sigil per spreuk.

| School | Midden | Sigil-rand | Schikking | Sporen |
| --- | --- | --- | --- | --- |
| Vuur | driehoek in de cirkel | cirkel | twee kolommen | inktvlek, runennotities in de kantlijn |
| IJs | zes spaken met ijstakjes | zeshoek | ring van zes | rijp in de hoeken, waterkring |
| Lucht | open cirkels en een spiraal | open cirkel | schuin langs de spiraal | veer in de kantlijn |
| Aarde | vierkant in de cirkel, wortels | stenen tablet | vier hoeken | aardevlekken, blad |
| Zelf gemaakt | scheve potloodcirkel | schets | vier plekken, leeg = "+ nieuwe spreuk" | ingeplakt vel, plakband, tekeningetje |

Regels:
- Geen religieuze tekens.
- Een zeshoek mag; twee driehoeken over elkaar niet.
- Een spreuk die je nog niet kent staat er vaag, met zijn niveau.
- Een sigil is per spreuk een SVG-pad. Er zijn er nu 16, plus de 6 van Vuur, en de zoon kan er zelf bij tekenen.

## Bouwstenen (hergebruikt in alle schermen)

| Bouwsteen | Varianten | Gebruikt in |
| --- | --- | --- |
| Omlijsting | gewoon, goud, rood; groot met hoekpunten, klein zonder | bijna alle panelen |
| Onderbalk | titel, regel, hint | grimoire, heldenboek, winkel |
| Goudknop | één per scherm | Beurt klaar, Op tafel |
| Knop | met icoon en waarde | rugzak, grimoire, groei, helden |
| Icoonknop (rond) | gewoon of gloeiend | logboek, spelleider, helden kiezen |
| Stille knop | alleen een rand | Niemand, ⚙ Spel |
| Tab | dicht of open | heldenboek, winkel, grimoire |
| Keuzechip | aan of uit | filters, "Lijkt op…", keuzes |
| Teller (− waarde +) | | waarden, monster maken en aanpassen, aantal |
| Hartjesrij | vol of leeg, met getal | kaarten, portret |
| Medaillon | effect met rondes; rood of blauw | portret, kaarten, waarden |
| Intentiebordje | | monsterkaart |
| Beurtvolgorde | nu, held of monster | middenlijn |
| Voortgangsbalk | | XP, meesterschap |
| Lege plek | stippellijn | +monster, rugzakvak, toonbank, nieuwe spreuk |
| Zegel | | Verslagen |
| Band | goud of rood | beurtwissel, monsterbeurt |
| Zwevend getal | schade of genezing | worp |
| Portret | boog, groot of klein | held aan de beurt |
| Doelwitlijn, d20, camerakader | | actie, worp, foto |

## Beelden die we nodig hebben

Hier zit het meeste werk. Er is veel hergebruik ("gedeelde beelden en varianten"):

- **Monsters:** één beeld per soort. Varianten maken we met een kleurtoon en een nummer (Trol 1, Trol 2). Een foto vervangt het beeld.
- **Helden:** één portret per held (een eigen tekening of foto).
- **Acties, spreuken en voorwerpen:** één icoon per soort. Voorlopig zijn dat emoji, later een eigen iconenset in inkt-stijl.
- **Sigils:** een SVG-pad per spreuk. Het zijn lijntekeningen, makkelijk zelf te maken.
- **Scholen:** één embleem per school, dezelfde tekening als op de tab.

## Gevolgen voor de techniek

- Slijtage en rafelrand van een kaart zijn deterministisch (uit de naam). Er wordt niets per kaart opgeslagen.
- De rafelfilters, de perkament-ruis en de mist worden één keer getekend en daarna als textuur hergebruikt. Op de tablet testen of dat vlot genoeg is (fase 2).
- "Terug" en het logboek vragen in de kern een geschiedenis van stappen, met per stap een leesbare zin.
