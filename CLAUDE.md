# Heldenbord — projectinstructies

Dit bestand is de bron van waarheid voor dit project. Lees het helemaal voordat je iets bouwt. Wijkt de code ervan af, vraag dan welke van de twee moet winnen.

## 1. Wat we maken

Een **companion-app voor tafelrollenspel**, voor een gezin dat samen speelt (twee ouders en een zoon van 8). De app draait op een **Android-tablet die liggend tussen de spelers op tafel ligt**.

- **De tafel is de kaart.** Figuren (LEGO-minifigs, gekochte of 3D-geprinte miniaturen) staan op echte tegels. De app tekent géén speelveld. Positie, bereik en wie naast wie staat, regelen de spelers aan tafel. De app vraagt hooguit "Staat het doelwit binnen bereik?". **Het hele afstandssysteem is uit te schakelen** (besloten 13 december 2026; ⚙ Spel → "Afstanden"), omdat het de vrijheid van het spel kan begrenzen: zie §5.13.
- **De app houdt de administratie bij:** beurten, hartjes, effecten, uitrusting, rugzak, goud, XP en niveaus, en vertelt monsters wat ze doen.
- **De engine doet alleen encounters** (besloten 13 december 2026): gevechten en wat helden erin meenemen (waarden, uitrusting, rugzak, XP). Het verhaal maken de spelers; de engine kent geen avonturen, plaatsen of opdrachten. Een verhaalengine kan later.
- **Eén generieke engine** onder een **simpele interface**. Werelden in de stijl van D&D, Gloomhaven, Might and Magic, Elder Scrolls of Fallout moeten later als *regelset + content* kunnen worden toegevoegd, zonder de kern om te gooien. We leveren zelf geen beschermde content uit die spellen mee; de gebruikers voeren hun eigen content in voor thuisgebruik.
- **De zoon ontwerpt mee.** Monsters, voorwerpen en talentkaarten moeten als **data** te maken zijn: liefst een invulscherm, anders een eenvoudig JSON-bestand. Nooit content die alleen in code kan.

## 2. Spelers en toon

- De interface is in het **Nederlands**, in gewone woorden die een kind van 8 begrijpt.
- **Grote knoppen** (minimaal 44 px, liever 64+ voor acties), weinig tekst, duidelijk wie aan de beurt is.
- Stijl: **fantasy-spelbord**, donker hout en goud, zoals een videogame-menu (zie het prototype). Monsterbeurten krijgen een rode kaart.
- Niemand gaat dood: bij 0 hartjes ben je verslagen en word je later weer wakker. Geen gore. Zijn **alle** helden verslagen, dan stopt het gevecht (niemand meer aan de beurt) en kies je "Wakker worden" (monsters van tafel, verslagen helden staan op met 1 leven, buit/goud/XP blijven) of Terug. Ook "Einde gevecht" maakt verslagen helden wakker.

**Universele uitrusting** (besloten 14 december 2026, `docs/armory.md`): wapens en bepantsering bestaan uit zes onafhankelijke keuzes (type, materiaal, kwaliteit, betoveringen, zeldzaamheid; de klasse volgt uit het type), net als het bestiarium een Engelse catalogus die de regels niet kent (`packages/engine/content/armory/`, `src/armory.ts`). Namen: gewoon beschrijvend (*Stalen langzwaard*), betoverd naar de sterkste betovering (*Vlammenkling*), legendarisch altijd een eigen naam. Een gewoon voorwerp mag één kleine betovering hebben. De vertaalstap naar Heldenbord laat betoveringen zonder regel (vuur, vorst, gif, bestendigheden…) zien als "nog zonder regel"; ze laten meetellen is een regelbesluit voor later. Geen invulscherm voor nu.

**Lootbibliotheek** (14 december 2026, `docs/loot.md`): alles wat geen wapen of pantser is (drankjes, rollen, bommen, eten, edelstenen, snuisterijen, handelswaar, kruiden, materialen uit de armory, monsteronderdelen, essences, sleutels, curiositeiten), als basis × graad, plus buittabellen. Elke bestiariumsoort krijgt vanzelf een tabel uit wat hij is (kenmerken → onderdelen, domein → essence, gereedschapgebruikers → goud en uitrusting, verzamelaars → edelstenen); een handgemaakte tabel kan die vervangen of uitbreiden. De gewone kleine helende drank is dezelfde als nu.

**Buit via leveled lists** (besloten 14 december 2026, `docs/loot.md` §6): zoals Morrowind. Een lijst heeft regels met een niveau; kans op niets, "alle niveaus" (anders alleen het hoogste niveau tot het groepsniveau), "elk" bij aantallen, geneste lijsten. Het **groepsniveau** speelt de rol van het spelersniveau. De lijsten zijn **berekend** (§6.1): bij het laden krijgt elk voorwerp een groep (wat het is) en een niveau (uit zijn prijs binnen zijn familie; wapens en pantser uit materiaal, kwaliteit en zeldzaamheid), en elke groep wordt vanzelf een lijst. Een nieuw voorwerp doet dus meteen mee; `buit` in het voorwerp stuurt bij. De json bevat alleen de opbouw. Welke lijsten een monster krijgt, volgt uit het monster zelf (bestiariumsoort, spreuken, wapen, sterkte; §6.2). Alles wat kan vallen staat echt in de content, dus opslagen blijven geldig. Een verslagen monster geeft zijn vaste beloning **plus** wat zijn lijsten geven, getrokken bij het einde van het gevecht. Dezelfde lijsten zijn bedoeld voor later: koopman (voorraad), beloningen, kisten (`geefBuit` met een buitbron). Lijsten staan in `packages/engine/content/buitlijsten.json`.

**Spreukenboeken** (besloten 14 december 2026, `docs/loot.md` §7): zoals MM7. Een held met klasse magie en het niveau van het boek leest het in de rugzak (knop **Lezen**), leert de spreuk, het boek is op; kost geen actie. Al bekend, te laag niveau of geen magie: het boek blijft. Een talent dat alleen een al bekende spreuk geeft, wordt niet meer aangeboden.

**Tussen de gevechten: het kamp** (besloten 14 december 2026). Na elk gevecht (gewonnen, verslagen of gestopt via Einde gevecht) komt de groep in het kamp: een venster met de helden (leven, mana, talent kiezen), buit op de grond, en de knop **Rusten** (leven en mana vol, tijdelijke effecten weg). Monsters die je in het kamp op tafel zet staan klaar maar vallen niet aan; de middenlijn toont al de inschatting en de knop **Gevecht beginnen** start het gevecht. Ook events tussen gevechten horen in dit venster.
- Slimme of grappige oplossingen worden net zo beloond als vechten (knop "Goed idee!").
- **Indeling: kaartentafel** (besloten 13 december 2026, variant C in `prototype/indeling.html`): monsters als grote kaarten in de bovenhelft met hun intentie erboven, een smalle middenlijn met ronde, goud, beurtvolgorde en "Beurt klaar" (sinds 15 december 2026 gaat de beurt na de ene actie van een held vanzelf door, na 1,5 s; er is geen "Beurt klaar"-knop meer: overslaan = je eigen gouden munt in de beurtvolgorde aantikken, ook na Terug), en in de onderhelft de held die aan de beurt is met zijn acties als hand kaarten.
- **Grimoire** (besloten 13 december 2026, schets in `prototype/indeling.html`): het spreukenboek is een echt grimoire zoals het boek in Might and Magic VII, maar met eigen tekens. Per magieschool één geïllustreerde perkamentbladzijde met in het midden een magische cirkel met runen en het embleem van de school; daaromheen de spreuken als getekende **sigils** in inkt, elk met een runenregel en zijn naam. Nog niet geleerde spreuken staan er als vage inkt met het niveau. De gekozen sigil gloeit. Wisselen van school gaat zoals in MM7: kleine vierkante tabs met het embleem van de school, vast aan de snede van het boek (de stapel bladzijden rechts). Er is alleen een tab voor elke school die de held kent; de open school steekt het verst uit en sluit aan op de bladzijde. Geen knoppen: **één keer tikken kiest** een spreuk (de sigil gloeit, de onderbalk zegt wat hij doet), **twee keer tikken spreekt** hem (het boek sluit, daarna tik je het doelwit). Het boek sluit ook met een tik naast het boek of de terugknop van de tablet. Geen religieuze tekens (geen kruis, geen pentagram of davidster). De hand in de kaartentafel vult zichzelf met de laatst gesproken spreuken; elke geleerde spreuk mag altijd uit het boek gesproken worden. Scholen, spreuken en sigils zijn data (een sigil is een beeld of SVG per spreuk).
- **Stijl: Nevel** (besloten 13 december 2026, eerste vel in `prototype/stijl.html`): alleen **kaarten** (monsters, acties, talenten, voorwerpen) en de **grimoire** zijn papier: oud, beschadigd perkament zoals in de MM7-grimoire (#c4ab7c met vlekken, verbrande randen en gerafelde kanten; tekst #24170c, rand in inkt: rood voor monsters, blauw voor magie, goud voor de gekozen kaart) op een bijna zwarte ondergrond met donkere mistwolken. Al het andere (panelen, menu's, knoppen, het heldenboek, de winkel) is een **donkere omlijsting** met een dunne gouden lijn en hoekpunten, soms met een kaart erin. **Geen grote perkamenten vlakken.** In de release drijft en golft de mist traag (twee lagen, minuten per rondgang); hij beweegt alleen met transform en staat stil bij "minder beweging" of batterijbesparing. Goud (#cfa95e) is alleen voor wie aan de beurt is en voor goud, rood (#8a2a1a) voor monsters en leven, blauw (#24406b) voor magie. Kopletter **IM Fell English SC** (oud drukwerk; cijfers uit Spectral, want IM Fell heeft ouderwetse cijfers), tekstletter **Spectral** 500, tekst nooit onder 16 px (besloten 15 december 2026, was Cinzel + Alegreya Sans: te licht en speels). Tekstkleuren gedempt bij het brons: tekst #d9ccb2, kop en nadruk oud goud #d4ae6a, zacht #a59884. De omlijsting is gegoten brons uit beelden (`img/rand/`, vel 16): hoeken en rail, getint goud of rood.
- **Schermen** (besloten 13 december 2026): `prototype/schermen.html` (gebouwd met `bouw-schermen.py`) is de referentie voor alle schermen, elk met de bediening eronder. Start (avonturen als omlijsting, tik = verder spelen), spelscherm, actie (gouden lijn naar het doelwit, één vraag "binnen N vakjes?"), worp (**vervallen**: worpen zijn onzichtbaar, zie §5.14), beurtwissel-band (goud held, rood monsters), monsterbeurt ("Wie kan hij raken?" + Niemand), buit (zegel "Verslagen"), nieuw niveau (1 van 3 talentkaarten, later kiezen mag), heldenboek met tabs rugzak / groei / waarden (elke waarde met zijn bron, alles aan te passen), grimoire, monster kiezen / zelf maken / foto / aanpassen (twee keer tikken op een monster), spelleider (Goed idee!, Doel bereikt, Buit geven, Winkel, **Terug** = laatste stap ongedaan, ⚙ Spel), logboek (het avontuur in zinnen) en winkel (twee keer tikken koopt, naar de toonbank slepen verkoopt). **Geven** = een voorwerp naar een held slepen. Gevolg voor de kern: "Terug" vraagt een geschiedenis van stappen die ongedaan te maken is, en het logboek een leesbare zin per stap. De bouwstenen staan in `docs/gui-elementen.md`.
- **HUD volwassener** (besloten 13 december 2026, `prototype/voorstel-hud.html`): **leven en mana als balken** (bij de held rechtop naast het portret zoals MM7, op kaarten liggend; traploos zoals in Morrowind, getal erbij), lijn-iconen in inkt en silhouetten in plaats van emoji, manakosten op spreukkaarten, een **gordel** met vier snelvakken voor dranken (twee keer tikken drinkt, vullen door uit de rugzak te slepen), dranken in drie maten (klein, gewoon, groot) voor leven en mana. **Rugzak zoals MM7**: een raster van **40 vakken (8 × 5)** waarin voorwerpen een vorm hebben (zwaard 1 × 3, schild 2 × 2, drank 1 × 1); wat past, mag mee. **De HUD toont alleen wat de kern uitrekent**: hoeveel leven, mana, wat een drank of spreuk doet, komt uit de regels (backend). Daar werken we later aan.
- **Zo min mogelijk interface.** Liever een gebaar dan een knop. **Geen dubbeltikken** (besloten 13 december 2026), met als enige uitzondering het grimoire (twee keer tikken spreekt). Eén tik doet het voor de hand liggende: een portret of vriend opent de rugzak, een drank in de gordel drinkt, een monster in de kiezer komt op tafel. **Actiekaarten sleep je naar het doelwit** (monster, held of vriend; een kaart zonder doelwit sleep je de tafel op); tikken op een kaart zegt alleen wat hij doet. In panelen kiest een tik en doet een knop in de onderbalk het (Drinken, Gooien, Dragen, Afdoen, Kies talent). Wat niet terug kan, vraagt "Zeker? Ja / Nee". Al het andere kan met Terug.
- **Flexibel boven streng.** De app mag het creatieve tafelspel nooit verstoren. Niets is verplicht in te vullen (de app vult standaardwaarden in), er zijn geen harde poorten of maxima voor wat spelers mogen doen, en alles is tijdens het spel aan te passen. De snelle weg komt eerst, details staan onder "Meer".

## 3. Wat er al is

`heldenbord-prototype.html` is een werkend prototype in één bestand: engine en interface samen, getest in de browser. Het is de **referentie voor gedrag en uiterlijk**, niet voor de structuur. Haal de engine eruit en zet hem netjes op volgens dit document.

Wat het prototype al kan: beurtbalk, heldenblad met tabbladen (Acties, Rugzak, Groei, Waarden), monsterbeurtkaart, effecten met duur, bevriezen met weerstand, vergif, transmutatie (kikker), vliegen, versnellen, uitrusting en rugzak, winkel, buit, XP, niveaus, talentkaarten, meesterschap, instelbaar leveltempo, en opslaan in localStorage.

## 4. Ontwerpprincipe: vaste kern, verwisselbare delen

| Vast in de kern | Verwisselbaar per regelset |
| --- | --- |
| Wezens, effecten, acties, voorwerpen | Hoe een poging wordt beslist (nu: d20 + kracht tegen 10 + verdediging) |
| Rekenvolgorde van effecten | Beurtvolgorde (nu: vaste volgorde, helden → familiars → monsters) |
| Rondes, duur, logboek | Progressie (nu: XP + niveaus + talenten + meesterschap) |
| Rugzak, uitrusting, goud | Monstergedrag |

Maak die drie verwisselbare delen echte interfaces (strategy-objecten), zodat een "Gloomhaven-regelset" met kaarten of een "Fallout-regelset" met percentages er later naast kan.

## 5. Engine-regels (normatief)

### 5.1 Wezen
Een wezen heeft `basiswaarden` (max hartjes, kracht, verdediging, snelheid, schadevermindering), een **huidige hartjes**-waarde, een lijst **actieve effecten**, en eventueel: kant (goed/kwaad), baas (voor een familiar), acties, uitrusting, rugzak, niveau, XP, talenten, meesterschap.

### 5.2 Gouden regel: reken, overschrijf nooit
Afgeleide waarden worden **altijd opnieuw berekend** uit basis + actieve effecten. Een effect past nooit zelf een opgeslagen waarde aan. (Les uit Morrowind: daar bleef een eigenschap te laag staan als versterking en verzwakking door elkaar heen afliepen, omdat waarden direct werden aangepast.) Alleen huidige hartjes en voorraden (goud, XP) zijn opgeslagen toestand.

### 5.3 Soorten effecten
Elk effect heeft: id, naam, bron (`src`), optionele duur in rondes, stapelregel, en nul of meer modificaties en/of een toestand.

| Soort | Betekenis |
| --- | --- |
| `set` | vervangt de basiswaarde (transmutatie). De laatst toegevoegde wint. |
| `add` | telt op (+2 kracht, −1 snelheid) |
| `mul` | +x %; binnen dezelfde `groep` optellen, groepen onderling vermenigvuldigen (zoals de schadecategorieën in Diablo III) |
| `reduce` | vermindering op wat overblijft: totaal = 1 − Π(1 − rᵢ). Twee keer 30% = 51%, nooit 100%. (Zoals wachttijdvermindering in Diablo III.) |
| `state` | toestand aan/uit: vliegend, bevroren, verdoofd, vergiftigd, kikker, weerstand |

**Rekenvolgorde per waarde:** `set` → `add` → schaling (familiar groeit mee met baas; monsters met groepsniveau) → `mul`-groepen → `reduce` → toestanden die overrulen (bevroren/verdoofd ⇒ snelheid 0) → grenzen (`LIMIT`).

Elke berekening levert ook een **uitleg** op ("basis 2 · Maliënkolder +2 · Schild +1"). Die wordt getoond in het tabblad Waarden en moet blijven werken.

### 5.4 Stapelen
- Zelfde effect + zelfde bron, met stapelregel "ververs": alleen de duur begint opnieuw.
- Zelfde effect uit verschillende bronnen telt allebei mee (bijvoorbeeld twee talenten "Taai").
- Tegenovergestelde getallen tellen gewoon op: +2 en −2 maakt 0.
- "Niet kunnen" wint van "extra kunnen": bevroren + versneld = snelheid 0. De versnelling telt weer zodra het ijs weg is.
- Maak stapelen per effect instelbaar, zodat een zwaardere regelset het anders kan doen.

### 5.5 Harde toestanden en weerstand
`bevroren` en `verdoofd` zijn **hard**: het wezen kan niet bewegen en niets doen. Loopt een hard effect af (of wordt het weggehaald, bijvoorbeeld door vuur), dan krijgt het wezen **2 rondes weerstand**: dan werkt geen enkel hard effect. Dat voorkomt dat iemand de hele avond stilstaat. (Naar het idee van de opbouwende weerstand tegen bevriezen en verdoven in Diablo III, versimpeld.)

### 5.6 Grenzen
Max hartjes 1–30, kracht 0–12, verdediging 0–12, snelheid 0–8, schadevermindering 0–90%. Zonder grenzen breekt het spel (Morrowind: oneindige intelligentie door stapelende drankjes).

### 5.7 Ronde
Volgorde: op **berekende aanvalssnelheid**, hoogste eerst (zie §5.14); alleen wie nog leeft. Na de laatste beurt: **tick** → per wezen eerst effecten met `tick` (vergif: 1 schade), dan duur −1, dan verlopen effecten verwijderen (hard → weerstand), dan nieuwe ronde.

Per beurt: lopen tot je snelheid (aan tafel) + **één actie, vast** (een tweede actie kan niet). Drankjes drinken mag altijd; gooien kost je actie.

### 5.8 Aanval (huidige regelset)
- Gooi d20. Raak als d20 + kracht ≥ 10 + verdediging van het doelwit, of bij een 20.
- 20 = superworp: dubbele schade.
- Schade = wapenschade (+1 bij meesterschap), daarna × (1 − schadevermindering), afgerond, minimaal 1.
- Talent "Twee kansen": gooi twee keer, de beste telt.
- Als kikker gebruik je geen wapen: "kikkertong", 1 schade.

### 5.9 Progressie (huidige regelset)
- **XP per held.** Bronnen: monster verslaan (de held die de laatste klap geeft; bij een familiar krijgt de baas het), "Goed idee!" (+3, door de spelleider) en "Doel bereikt" (+5 voor elke held).
- **XP voor het volgende niveau** = 10 × huidig niveau × tempo. Het tempo is instelbaar (0,5–3). Restant-XP schuift door. Hoogste niveau 10.
- **Nieuw niveau:** +1 max hartje (een blijvend effect met bron `niveauN`) en **kies 1 van 3 willekeurige talentkaarten** die passen bij de klasse (alle / magie / strijd), nog niet op het maximum zijn en waarvan de voorwaarde klopt. Kiezen mag later.
- **Talentkaarten** zijn data: +1 waarde, een nieuwe actie of spreuk, of een verbetering van een bestaande (zoals de runen in Diablo: "Heet vuur", "Diepvries").
- **Meesterschap:** na 10 treffers met één wapen +1 schade met dat wapen.
- **Familiar** krijgt +1 max hartje per niveau van zijn baas boven 1.
- **Monsters schalen** met het groepsniveau (gemiddelde, afgerond): +2 max hartjes per niveau boven 1, +1 kracht per 2 niveaus. XP-beloning: basis + 2 per niveau boven 1.

### 5.10 Inventaris
- **Uitrusting:** zes plekken (besloten 14 december 2026): wapen, andere hand, hoofd, lichaam, voeten, sieraad. Dragen geeft een blijvend effect met bron `slot:<plek>`; afdoen haalt het weg. Wisselen zet het oude voorwerp in de rugzak.
- **Rugzak:** het MM7-raster van 40 vakken (8 × 5); voorwerpen hebben een vorm. Past het niet, dan **weigert** de rugzak met een melding.
- **Voorwerpen:** draagbaar (`slot`), verbruikbaar (`use`, op jezelf) of te gooien (`aim`, op een doelwit).
- **Goud** is van de hele groep. Kopen voor de prijs, verkopen voor de halve prijs.
- **Buit** van een verslagen monster: XP meteen; goud en voorwerpen gaan in de buitpot en worden pas bij het **einde van het gevecht** uit de lijsten getrokken (14 december 2026). Goud naar de groep; de voorwerpen liggen klaar in het **buitscherm** (opent vanzelf in het kamp): sleep een voorwerp naar een held, of kies een held en tik het aan; het gaat in zijn rugzak. "Alles verdelen" geeft de rest aan wie de meeste ruimte heeft; wat je laat liggen, blijft in het kamp klaarliggen.
- Geven mag altijd. (Open keuze, zie §9.)

### 5.11 Monsterbeurt zonder kaart
De app toont per monster één kaart met wat hij doet ("Loopt tot N vakjes en slaat met X"). Een monster dat niets kan doen, slaat over.

**Is het gevecht haalbaar?** (besloten 13 december 2026) De engine speelt het gevecht onzichtbaar 120 keer na met de echte regels (`packages/engine/src/inschatting.ts`): helden spelen eenvoudig maar verstandig (drinken bij ≤ 1/3 leven, een zwakke vriend genezen, anders het zwakste monster aanpakken, spreuk vóór gewone aanval), monsters zoals altijd. Daaruit komen winkans, leven-verlies en hoeveel helden er gemiddeld vallen, samengevat in vijf treden: **Makkelijk** (winst ≥ 90%, verlies < 20%), **Leuk gevecht** (winst ≥ 90%, verlies ≥ 20%, meestal valt er niemand), **Spannend** (winst 65–90%, of er valt gemiddeld iemand), **Zwaar** (35–65%), **Te zwaar** (< 35%). Het label staat op de middenlijn en schuift mee tijdens het gevecht (tik = uitleg in gewone taal, geen getallen). Monsters komen **één tegelijk** op tafel: in de kiezer toont elke kaart vooraf hoe het gevecht wordt als hij erbij komt; tik kiest, de knop "… op tafel" zet er één neer en sluit de kiezer.

**Monsters kiezen zelf** (besloten 13 december 2026): de spelers wijzen geen doelwit aan. Elk monster houdt **woede** bij per tegenstander: aangevallen worden geeft +3 (ook bij mis), geraakt worden +1 per punt schade, en aan het eind van elke ronde blijft de helft over. Het doelwit wordt gewogen geloot: gewicht 1 + woede, +2 voor een tegenstander met ≤ 1/3 leven. Zo slaat een monster meestal terug naar wie hem dwarszat, maar soms verrast hij. Is het doelwit ook de boosste, dan meldt de app "Trol 1 is boos op Jager". De monsterbeurt loopt vanzelf (kort zien wie aan de beurt is, tik = meteen); na Terug wacht hij op "Verder", zodat je ook voorbij een monster terug kunt. De engine kan nog steeds "niemand" (doelwit null) voor later gebruik door de spelleider.

 Later: monstergedrag als data (doelwitvoorkeur, vluchten bij weinig hartjes, speciale acties).

### 5.12 Monsters bijplaatsen (besloten 13 december 2026)
- Iedereen kan op elk moment een monster op tafel zetten: via de "+"-plek achteraan de monsterrij opent een **carrousel** met alle monstersoorten (Alle, Zelf gemaakt, per omgeving). Je kiest een soort en een aantal.
- **Een nieuw monster doet meteen mee**: het komt in deze ronde achteraan de monsterbeurten. Dat wijkt af van het prototype, waar de monsters vast bij het begin stonden.
- **Eigen monster maken** kan altijd, vanuit de carrousel ("+ Zelf maken"). Alleen een naam is nodig; ontbrekende waarden krijgen standaardwaarden. "Bewaren" zet hem bij Zelf gemaakt, "Alleen voor nu" verdwijnt na dit avontuur.
- **Foto van een figuur als monster** (besloten 13 december 2026): de "+"-plek heeft naast "Kiezen" (de carrousel) een knop **📷 Foto**. Die opent direct de achtercamera met een kader in de vorm van een monsterkaart. Daarna optioneel "Lijkt op…": de waarden komen van een bestaande soort, of van kant-en-klare sets zwak / gewoon / sterk (niets kiezen = gewoon). De foto wordt het plaatje van de kaart, de naam is standaard "Monster N" en tikbaar. Drie tikken van foto tot monster op tafel; "Ook bewaren" zet hem in de carrousel bij Zelf gemaakt. Techniek: de Camera-plugin van Capacitor op de tablet, `<input type="file" accept="image/*" capture="environment">` in de browser; verkleind naar WebP (512 px) en lokaal bewaard in IndexedDB. Foto's verlaten de tablet nooit, ook niet in een export, tenzij de gebruiker daar zelf voor kiest.
- Meerdere van dezelfde soort krijgen automatisch een nummer (Trol 1, Trol 2), en optioneel een kleurteken dat ook op de figuur aan tafel kan.
- Monsters schalen bij het plaatsen met het groepsniveau (§5.9).
- Een monster op tafel is altijd aan te passen (hartjes, waarden) en van tafel te halen zonder dat het als verslagen telt.

### 5.13 Afstanden aan of uit (besloten 13 december 2026)
- Eén instelling per avontuur, **"Afstanden"**, standaard aan, op elk moment om te zetten (ook midden in een gevecht).
- **Uit** betekent: geen bereikvraag ("binnen N vakjes?"), geen vakjes op kaarten, intentiebordjes en de monsterbeurt ("Loopt naar de dichtstbijzijnde held en slaat toe"), snelheid niet getoond en niet gebruikt. Bereik, snelheid en effecten op snelheid blijven in de data staan en gaan gewoon weer mee als je het aanzet.
- De kern rekent hetzelfde; alleen de vraag en de getallen over afstand vallen weg. Wie iets mag raken, bepalen de spelers aan tafel.
- **Afstandswapens houden hun voordeel zonder vakjes:** wie met een afstandswapen (boog, gooien, en waarschijnlijk ook spreuken op afstand) aanvalt, krijgt meer **uitwijkkans** tegen een **melee-tegenaanval** tot zijn volgende beurt. Dat gebeurt **vanzelf, zonder bediening**; de HUD meldt alleen de uitkomst ("Uil ontwijkt Trol 1"). Hoeveel, en of het ook met afstanden aan geldt, is backend: later.

### 5.14 Encounters, worpen, mana en beurtvolgorde (besloten 13 december 2026)
- **Worpen zijn onzichtbaar.** De app gooit zelf; er is geen worpscherm en geen dobbelsteen in beeld. Hooguit een klein symbool bij de uitkomst (raak, mis, superworp, ontweken). Het logboek noemt de uitkomst, niet de getallen.
- **Uitwijken** werkt automatisch en wordt alleen gemeld.
- **Spreuken zonder genoeg mana kunnen niet**: de kaart is dan vaag en niet te spreken.
- **Eén actie per beurt is vast.**
- **Beurtvolgorde** = berekende **aanvalssnelheid** (afgeleide waarde uit attributen, wapen en effecten), hoogste eerst; elke ronde opnieuw berekend, zodat versnellen en bevriezen meetellen. Gelijk: helden voor monsters, daarna vaste volgorde. Een bijgeplaatst monster speelt nog deze ronde, op zijn plek tussen wie nog niet aan de beurt was.
- **Volle rugzak weigert** (zie §5.10).

## 6. Content als data

Alles hieronder moet zonder code toe te voegen zijn, en valideerbaar (schema + duidelijke foutmelding in het Nederlands):

- **Effecten** (`FX`): naam, duur, stapelregel, modificaties, toestand, hard, tick.
- **Voorwerpen** (`ITEMS`): naam, icoon, plek of gebruik of gooien, effect, schade, bereik, prijs, korte tekst.
- **Acties en spreuken** (`ACTS`): naam, icoon, soort doelwit (vijand/vriend/ieder/geen), wat het doet, opgebouwd uit bouwstenen: schade, genezing, effect toevoegen, effect weghalen.
- **Talentkaarten** (`TAL`): naam, icoon, klasse, maximum, voorwaarde, wat het geeft.
- **Monsters**: basiswaarden, wapen, XP, buit, gedrag.
- **Helden en klassen.**

- **Beelden** (veld `beeld` bij alles hierboven): een gedeeld basisbeeld plus een variant (tint, maat, spiegel, teken), nooit een eigen plaatje per ding. Een echt plaatje is een bestand in `packages/app/src/beeld/img/<soort>/<naam>.webp` en vervangt de tekening overal; geen code nodig. Vraag pas een nieuw basisbeeld als een bestaand beeld met variant echt niet past. Zie `docs/graphics.md` §3 en het overzicht `#beelden` in de app.

Bouw voor de zoon een **invulscherm** voor monsters, voorwerpen en talentkaarten, met dezelfde velden als een kaartje op papier: naam, plaatje kiezen, hartjes, wat doet hij, zwakke plek.

## 7. Architectuur (voorstel, bespreek dit eerst)

- **TypeScript.** De engine is een los pakket zonder DOM: pure functies en data, met een **injecteerbare random-generator** (met seed, voor tests) en een **logboek van gebeurtenissen**.
- **Interface** apart: Vite + een licht framework (bijvoorbeeld Preact of Svelte). Kies wat het eenvoudigst is voor iemand die het later zelf wil aanpassen, en leg de keuze uit.
- **Android:** Capacitor rond de web-app, zodat het als echte, installeerbare app op de tablet draait en **offline** werkt.
- **Opslaan:** lokaal (IndexedDB), plus **export en import van een JSON-bestand** voor de stand en voor eigen content.
- Houd de engine bruikbaar voor een tweede front-end: er bestaat ook een apart project voor een **tekst-RPG-engine met AI-verteller** (Might and Magic VII, Emerald Island). Op termijn delen die misschien dezelfde kern.

## 8. Tests (Vitest), minimaal deze

1. Maliënkolder: verdediging +2 en snelheid −1; uitleg klopt.
2. Twee `reduce`-bronnen van 30% geven 51%.
3. Bevroren + versneld ⇒ snelheid 0; na het ontdooien weer dubbel.
4. Na bevriezen: 2 rondes weerstand; een nieuw hard effect lukt dan niet.
5. Kikker vervangt kracht, verdediging en snelheid; daarna weer de oude waarden.
6. Vergif doet 1 schade per ronde en verloopt na 3 rondes; tegengif haalt het weg.
7. XP-overloop: van niveau 1 naar 3 in één keer met genoeg XP; restant klopt; open talentkeuzes = 2.
8. Talentaanbod respecteert klasse, maximum en voorwaarde.
9. Meesterschap gaat precies na de 10e treffer in.
10. Uitrusting wisselen zet het oude voorwerp in de rugzak; afdoen bij een volle rugzak wordt geweigerd.
11. Monsterschaling met het groepsniveau.
12. Grenzen: niets komt boven het maximum of onder het minimum.

## 9. Open keuzes (vraag de gebruiker voordat je ze vastlegt)

- Goud voor de groep (nu) of per held?
- Geven altijd (nu), of alleen als helden naast elkaar staan, en kost dat dan een actie?
- Formules voor leven en mana (ras, uithoudingsvermogen, kracht, intelligentie, niveau, ...): later, in de regels, niet in de HUD. Ook: wat dranken precies doen en wat spreuken kosten.
- Welk interface-framework?
- Volgorde van de regelsets na de eigen regelset.
- Delen van de kern met de tekst-RPG-engine.

## 10. Werkafspraken

- **Overleg en stel voor voordat je grote stukken bouwt.** Begin elke fase met een kort plan.
- Kleine stappen, kleine commits met duidelijke berichten, tests groen voor elke commit.
- Interface in gewoon Nederlands; code-namen mogen Engels of Nederlands, maar wees consequent.
- Leg in eenvoudige taal uit wat je hebt gedaan. De gebruiker is wetenschapper en technisch sterk, maar geen front-endontwikkelaar.
- Zet het gedrag van het prototype niet stilletjes om. Wil je een regel veranderen, zeg het dan eerst.

## 11. Fasen

1. **Kern:** engine in TypeScript uit het prototype halen, met alle tests uit §8.
2. **Interface:** het prototype nabouwen op de nieuwe kern (beurtbalk, heldenblad, monsterkaart, rugzak, groei, spelleidermenu).
3. **Content als data:** JSON-schema's, laden en valideren, export en import.
4. **Invulschermen** voor de zoon: monster, voorwerp, talentkaart.
5. **Android-app** via Capacitor, offline.
6. **Tweede regelset** als bewijs dat de kern echt generiek is.
