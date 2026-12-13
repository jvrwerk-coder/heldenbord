# Interface van Heldenbord: wat er tot nu toe gekozen is

Stand: 13 december 2026. Alles hieronder is ontwerp; gebouwd is er nog niets. De schetsen staan in [`prototype/indeling.html`](../prototype/indeling.html) (open in een browser, 1280 × 800 per vel). De besluiten staan ook in [CLAUDE.md](../CLAUDE.md) §2 en §5.12, en die is leidend.

## Principes

1. **Flexibel boven streng.** De app mag het creatieve tafelspel nooit verstoren. Niets is verplicht in te vullen, er zijn geen poorten of maxima, en alles is tijdens het spel aan te passen.
2. **Zo min mogelijk interface.** Een gebaar gaat voor een knop. Geen dubbeltikken, behalve in het grimoire. Eén tik doet het voor de hand liggende; actiekaarten in de hand sleep je naar het doelwit; in panelen kiest een tik en doet een knop in de onderbalk het.
3. Uit het onderzoek: laat zien wat er gaat gebeuren (intentie van monsters), toestand hoort bij het figuur, kindmaat (niets onder 16 px, tikvlakken van 64 px), en leesbaar van de overkant.

## Het spelscherm: de kaartentafel

Gekozen uit drie varianten (strook, kroon en kaartentafel), naar Elder Scrolls: Legends, Hearthstone en Slay the Spire.

| Zone | Wat erin staat |
| --- | --- |
| **Bovenhelft: kant van de monsters** | Monsters als grote kaarten, met boven elke kaart een intentiebordje ("⚔ 3 · naast"). Daarachter een "+"-plek om monsters bij te plaatsen. Logboek en Spelleider rechtsboven. Vertellerszin linksboven. |
| **Middenlijn** | Ronde, goud, de beurtvolgorde als kleine portretten, de knop Draai, en rechts de grote ronde knop **Beurt klaar**. |
| **Onderhelft: kant van de helden** | De held die aan de beurt is als groot portret met hartjes en medaillons (toestand met rondes), de andere helden klein ernaast, en de **acties als waaier kaarten**. Rugzak en Groei · Waarden als knoppen rechts. |

**Een actie gebruiken:** tik een kaart, tik dan het doelwit. Er verschijnt een pijl van kaart naar doelwit.

## Monsters op tafel

- De **"+"-plek** achteraan de monsterrij heeft twee wegen: **📷 Foto** en **Kiezen**.
- **Kiezen** opent een **carrousel** over de monsterhelft. Je bladert door alle soorten (tabjes: Alle, Zelf gemaakt, per omgeving). Elke kaart toont plaatje, hartjes, snelheid, wapen, zwakke plek, XP en een vertellerszin. Je kiest een aantal en zet ze op tafel.
- **Foto:** de achtercamera opent met een kader in de vorm van een kaart. Daarna kies je optioneel "Lijkt op…": de waarden komen dan van een bestaande soort, of van zwak, gewoon of sterk. Dan zet je hem op tafel. Dat zijn drie tikken. De foto blijft op de tablet.
- **Zelf maken** (vanuit de carrousel) opent een invulscherm. Alleen de naam is nodig. Hartjes, schade en snelheid stel je in met grote − en +, aanval en zwakke plek kies je uit knoppen. "Bewaren" zet het monster in de carrousel, "Alleen voor nu" niet.
- **Een nieuw monster doet meteen mee**, achteraan de monsterbeurten van deze ronde.
- Dezelfde soort krijgt automatisch een nummer (Trol 1, Trol 2). Een kleurteken dat ook op de figuur kan, is optioneel.
- Monsters schalen met het groepsniveau. Je kunt ze altijd aanpassen, of van tafel halen zonder dat ze als verslagen tellen.

## Grimoire (spreukenboek)

Opgebouwd zoals het boek in Might and Magic VII, maar met eigen tekens.

- **Eén perkamentbladzijde per magieschool.** In het midden een magische cirkel met runen en het gloeiende embleem van de school. Daaromheen de spreuken als **sigils in inkt**, elk met een runenregel en de naam.
- Een spreuk die je nog niet kent staat er als vage inkt, met het niveau waarop je hem kunt leren.
- **School wisselen** gaat met kleine vierkante tabs aan de snede van het boek, net als in MM7. Er is alleen een tab voor elke school die de held kent. De open school steekt het verst uit.
- **Één keer tikken kiest** een spreuk: de sigil gloeit en de onderbalk zegt wat hij doet. **Twee keer tikken spreekt** hem: het boek sluit en je tikt het doelwit.
- Het boek sluit met een tik naast het boek of de terugknop.
- De hand vult zichzelf met de laatst gesproken spreuken.
- Er zijn geen religieuze tekens: geen kruis, pentagram of davidster. Scholen, spreuken en sigils zijn data, dus je zoon kan er zelf een tekenen.

## Stijl: Nevel

Gekozen uit vijf voorstellen in [`prototype/stijl.html`](../prototype/stijl.html) (Lantaarnlicht, Speltafel, Grimoire-licht, en de kruisingen Lantaarntafel en Speelmat). Nevel is Speelmat op een bijna zwarte mistwolk:

- Alles wat je aanraakt is een **kaart van oud perkament** zoals in de MM7-grimoire: vlekken, verbrande randen, gerafelde kanten, en een rand in inkt (rood = monster, blauw = magie, goud = gekozen). Tekst op perkament 8 : 1.
- De ondergrond is een **bijna zwarte mistwolk**.
- **Papier alleen voor kaarten en de grimoire.** Panelen, menu's, knoppen, het heldenboek en de winkel zijn donkere omlijstingen met een dunne gouden lijn, soms met een kaart erin. Geen grote perkamenten vlakken.
- De **mist drijft en golft traag** in de release, en staat stil bij "minder beweging".
- **Kleuren met één betekenis:** goud = aan de beurt en goud, rood = monster en leven, blauw = magie.
- **Letters:** Cinzel voor namen en koppen, Alegreya Sans voor alle tekst, nooit onder 16 px.

## Alle schermen (besloten 13 december 2026)

Alle schermen staan in de stijl Nevel in [`prototype/schermen.html`](../prototype/schermen.html) (gemaakt met `bouw-schermen.py`), elk met een regel uitleg over de bediening. Nieuw ten opzichte van de besluiten hierboven:

- **Start:** de opgeslagen avonturen als perkamentkaarten; tik = verder spelen. Geen instellingen vooraf.
- **Actie:** gouden lijn van kaart naar doelwit, één vraag "binnen 4 vakjes?" (✓ / ✗). **Worp:** tik de d20 en de app gooit, of houd hem vast en kies wat je zelf gooide. Raak of mis in gewone woorden, schade vliegt naar de kaart.
- **Monster toevoegen:** één tegelijk. In de kiezer toont elke monsterkaart vooraf hoe het gevecht wordt als hij erbij komt (Makkelijk, Leuk gevecht, Spannend, Zwaar, Te zwaar); de knop "… op tafel" zet er één neer. Op de middenlijn staat steeds de inschatting van het gevecht zoals het nu is.
- **Monsterbeurt:** rode band, één monsterkaart met wat hij doet; hij kiest zelf zijn doelwit (woede + toeval) en speelt vanzelf. Na Terug wacht hij op "Verder".
- **Buit:** rood zegel "Verslagen" op de kaart, een perkamentje met goud, voorwerp en XP; slepen geeft het voorwerp aan een ander.
- **Nieuw niveau:** drie talentkaarten in een waaier; tik kiest, de knop "Kies …" in de onderbalk neemt hem, later kiezen mag.
- **Heldenboek:** een omlijsting met tabs rechts, voorwerpen en talenten als kaarten erin: 🎒 rugzak (vier draagplekken en acht vakken), ⭐ groei (XP, meesterschap, talenten, waar de XP vandaan kwam), 🛡️ waarden (elke waarde met zijn bron, twee keer tikken geeft − en +).
- **Monster aanpassen:** een knop op de monsterkaart (nog te ontwerpen; geen dubbeltik); hartjes, waarden, effecten, kleurteken, "van tafel halen".
- **Spelleider (🎲):** blad van rechts met Goed idee!, Doel bereikt, Buit geven, Winkel, Terug (laatste stap ongedaan) en ⚙️ Spel.
- **Logboek (📜):** het verhaal van het avontuur in zinnen, nieuwste bovenaan.
- **Winkel:** een bladzijde zoals het heldenboek; tik kiest, de knop "Kopen" in de onderbalk koopt voor de held die aan de beurt is, verkopen door naar de toonbank te slepen.

## Volwassener HUD (besloten 13 december 2026)

Staat in [`prototype/voorstel-hud.html`](../prototype/voorstel-hud.html) (gemaakt met `bouw-voorstel.py`).

- **Leven en mana als balken** in plaats van hartjes. Bij de held staan ze rechtop naast het portret (zoals MM7), op kaarten liggend. Traploos zoals in Morrowind, het getal erbij, en net verloren leven blijft even licht staan.
- **Lijn-iconen in inkt en silhouetten** in plaats van emoji, met rechtere hoeken.
- **Manakosten** op elke spreukkaart.
- **Gordel:** vier snelvakken per held, alleen voor dranken. Eén tik drinkt (Terug als het per ongeluk was); vullen door een drank uit de rugzak te slepen.
- **Dranken** in drie maten (klein, gewoon, groot) voor leven en voor mana. Dat zijn zes dranken uit drie flesvormen en twee kleuren.
- **Rugzak zoals MM7:** een raster van 40 vakken (8 × 5); voorwerpen hebben een vorm en wat past, mag mee. (Het Morrowind-raster viel af.)
- **Regels zijn backend.** Getallen in de schetsen zijn vulling. Leven en mana kunnen later met formules uit ras, uithoudingsvermogen, kracht, intelligentie en niveau komen; dat bedenken we als de regels aan de beurt zijn.

## Afstanden uit te schakelen (besloten 13 december 2026)

Onder ⚙ Spel staat de schakelaar **Afstanden**. Uit: geen "binnen N vakjes?", geen vakjes op kaarten en in de monsterbeurt, geen snelheid. De spelers bepalen aan tafel wie wat kan raken. Wie met een afstandswapen aanvalt, wijkt tot zijn volgende beurt vanzelf makkelijker uit voor een melee-tegenaanval; de app meldt alleen "Uil ontwijkt Trol 1".

## Gevecht: onzichtbare worpen en vaste beurt (besloten 13 december 2026)

- **Worpen zijn onzichtbaar**: geen worpscherm en geen dobbelsteen in beeld, hooguit een klein symbool bij de uitkomst. Het worp-vel in `schermen.html` vervalt.
- **Eén actie per beurt**, daarna zijn de actiekaarten vaag. **Spreuken zonder genoeg mana** zijn vaag en niet te spreken.
- **Beurtvolgorde** op berekende aanvalssnelheid, elke ronde opnieuw; de middenlijn toont die volgorde.
- **Volle rugzak weigert**, met een melding.
- De engine doet **alleen encounters**; het verhaal maken de spelers. Ontwerp: `docs/engine.md`. Zie CLAUDE.md §5.13 en het vel "Spel-instellingen" in `prototype/voorstel-hud.html`.

## Geschetst, maar nog niet expliciet gekozen

- **Beurtwissel als moment:** een banner schuift over het gedimde scherm, in goud bij helden en in rood bij monsters. Bij een monster blijft hij even staan als monsterkaart, daarna slaat het monster vanzelf toe. Hij draait mee met Draai.

## Nog open

- Wat een **zwakke plek** precies doet. Voorstel: +1 schade.
- Hoe de app **kracht, verdediging en XP** afleidt bij een eigen monster.
- **Interface-framework** voor de echte app (CLAUDE.md §9).
