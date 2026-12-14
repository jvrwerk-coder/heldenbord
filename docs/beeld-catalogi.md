# Beeldcatalogi: veel beelden per generatie

14 december 2026. Aanvulling op `docs/graphics.md` §4: in plaats van één beeld per keer laat je een **vel** maken met een raster van beelden. Die zijn dan vanzelf even groot en in dezelfde stijl; een script knipt ze los.

## Waar gratis genereren

| Dienst | Gratis | Goed voor | Let op |
| --- | --- | --- | --- |
| **Google Gemini** (gemini.google.com, beeldmodel "Nano Banana") | Ja, met dagelijkse limiet | **Eerste keus.** Volgt rasters goed, en kan *hetzelfde* beeld opnieuw maken op de andere achtergrond (voor de lastige gevallen). Dit is al de werkwijze van het project. | Vierkant vragen ("square image, 1:1"). Klein watermerkje in de hoek: valt buiten de cellen als je marge vraagt. |
| **Microsoft Designer / Bing Image Creator** (bing.com/create) | Ja, met dagelijkse snelle credits, daarna trager | Tweede bron als Gemini op is. Mooie geschilderde stijl. | Kan niet "zelfde beeld op een andere achtergrond": geen probleem, want één achtergrond is genoeg. |
| **ChatGPT** (gratis account) | Een paar beelden per dag | Zeer goede rasters en tekst-loze iconen. Kan ook direct een transparante achtergrond geven ("transparent background"). | Snel op. |
| **Leonardo.ai / Ideogram** | Dagelijkse gratis credits | Extra ronde, varianten. | Vaak openbaar zichtbaar op gratis tier. |
| **Eigen pc: Fooocus of ComfyUI** (Stable Diffusion / Flux) | Onbeperkt, lokaal | Veel varianten van één stijl, met een vaste seed. | Vraagt een goede videokaart (≥ 8 GB) en wat installeerwerk. |

Limieten veranderen vaak; check ze per dienst. Voor een vaste stijl: maak **alle vellen in één gesprek** in Gemini, en begin elk vel met dezelfde stijlzin.

## Werkwijze

1. Plak de prompt zoals hij er staat. **De achtergrond zit al in de prompt** en past bij waar het beeld in de app komt (zie de tabel hieronder). Eén achtergrond is genoeg.
2. Sla op als `art/ruw/<vel>_zwart.png` of `art/ruw/<vel>_wit.png` (bv. `vel1_zwart.png`).
3. Het knipscript (`tools/beeld.py`, nog te maken uit `MM7/tools/matte.py`) haalt de achtergrond weg, knipt de cellen los, maakt WebP's en zet ze op de juiste plek met de namen uit de tabel bij het vel.
4. Alleen als een cel lelijk loskomt (doorzichtig glas op wit, een spook op wit): vraag in hetzelfde gesprek *"Exactly the same image, identical layout and objects, but on a plain flat white background"* (of black), en sla die naast de eerste op. Dan rekent het script de doorzichtigheid exact uit.

### Welke achtergrond, en waarom

Met één achtergrond houdt elk beeld een flinterdun randje van die kleur. Dat randje moet wegvallen tegen de ondergrond in de app. Daarom:

| Vel | Achtergrond | Staat in de app op |
| --- | --- | --- |
| 1, 2, 2b uitrusting | **zwart** | rugzak, buit, kamp, snelbalk (donker) |
| 3 acties en spreuken | **wit** | actie- en talentkaarten (perkament) |
| 4 toestanden | **zwart** | beurtbalk (donker) |
| 5 drankjes | **zwart** | rugzak, snelbalk (donker); glas komt op zwart ook mooier uit |
| 6, 7 helden, familiars | **zwart** | heldenboek, beurtbalk (donker venster) |
| 8 – 11 monsters | **zwart** | donkerrood venster, ook op de monsterkaart |
| 12 sigils | **wit** | grimoire (perkament) |
| sfeer | geen | is zelf de achtergrond |

Op zwart vraagt elke prompt om een **zacht warm randlicht**. Dan verdwijnen donkere dingen (raaf, zwarte kat, obsidiaan, vampier, schaduw) niet in de achtergrond, en het past bij de donkere stijl Nevel. Op beide achtergronden vraagt de prompt om **geen schaduw op de grond**: die zet de app er zelf onder (een zachte schaduw onder iconen en onder de voeten van wezens), zodat alle beelden er hetzelfde bij staan.

**Rastergrootte en resolutie.** Een generator geeft meestal ~1024 px vierkant (soms 2048):

- **Iconen 4×4** → 256 px per cel = precies het app-formaat.
- **Portretten 2×2** → 512 px per cel = precies het app-formaat. 3×3 kan ook (≈340 px, scherp genoeg op de tablet), en geeft meer avatars per keer.
- Groter dan 4×4 gaat mis: cellen lopen in elkaar en de volgorde klopt niet meer.

Controleer na het genereren of de **volgorde** klopt met de tabel; generators verwisselen soms twee cellen. Dat is in het knipscript makkelijk om te zetten.

## Vaste blokken (staan al in elke prompt hieronder)

**Rasterzin** (de marge is wit of zwart, net als de achtergrond van het vel)
> A sprite sheet: a square image divided into an even N×N grid of equal square cells, with generous empty black margin around each object so no object touches a cell edge or another object. One object per cell, all at the same scale and centred, ordered row by row, left to right. No grid lines, no borders, no text, no numbers, no labels.

**Stijlzin** (uit `graphics.md`, vastgesteld)
> Hand-painted fantasy RPG art in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading, clear readable silhouette, friendly rather than scary (for a family game with an 8-year-old).

**Achtergrondzin zwart**
> plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself.

**Achtergrondzin wit**
> plain flat pure white background (#ffffff). No cast shadows, no ground, nothing spilling onto the background.

Geen namen van bestaande spellen in de prompt zelf nodig; de beschrijving is genoeg en voorkomt nagemaakte beschermde beelden (CLAUDE.md §1).

---

## Vel 1 — Iconen: de 16 basisbeelden (`icoon/`, 4×4)

**Achtergrond: ZWART.** In de app staat dit op: rugzak, buitscherm, kamp en snelbalk: donkere omlijsting. Een eventueel randje valt daar weg tegen het donker.

Dit vel heeft de meeste impact: deze 16 dragen samen bijna alle voorwerpen, talenten en buit.

| | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| **A** | zwaard | schild | boog | staf |
| **B** | ring | edelsteen | mantel | kroon |
| **C** | rol | boek | sleutel | rugzak |
| **D** | brood | blad | vlam | ijs |

```text
A sprite sheet: a square image (1:1) divided into an even 4×4 grid of equal square cells, with generous empty black margin around each object so no object touches a cell edge or another object. One object per cell, all at the same scale and centred, ordered row by row, left to right. No grid lines, no borders, no text, no numbers, no labels.
Hand-painted fantasy RPG item icons in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading, clear readable silhouette, friendly rather than scary (for a family game with an 8-year-old), plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself.
All items are plain and unenchanted: no glow, no magic effects, no coloured gems, very little ornament. Simple neutral materials only: bare grey steel, plain brown wood and leather, undyed cloth. They will be recoloured later, so keep colours neutral.
Row 1: a plain steel longsword with leather grip; a round wooden shield with iron rim; a wooden longbow with string; a gnarled wooden staff with a clear, unlit crystal on top.
Row 2: a simple silver-grey ring with a small clear colourless stone; a large faceted gemstone (neutral white-blue so it can be recoloured); a folded hooded travelling cloak; a small plain silver-grey crown.
Row 3: a rolled parchment scroll with wax seal; a closed leather-bound book with brass corners; an old iron key; a leather adventurer's backpack.
Row 4: a round loaf of bread; a single green leaf; a single flickering flame (no fuel, just the fire); a cluster of ice crystals.
```

## Vel 2 — Iconen: meer uitrusting (`icoon/`, 4×4)

**Achtergrond: ZWART.** In de app staat dit op: rugzak, buitscherm, kamp en snelbalk: donkere omlijsting. Een eventueel randje valt daar weg tegen het donker.

Nieuwe basisbeelden, om meer buit en armory-spullen een eigen silhouet te geven.

| | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| **A** | dolk | bijl | hamer | speer |
| **B** | toverstok | kruisboog | pijlkoker | knots |
| **C** | helm | harnas | maliën | handschoen |
| **D** | laarzen | amulet | gordel | buidel |

```text
A sprite sheet: a square image (1:1) divided into an even 4×4 grid of equal square cells, with generous empty black margin around each object so no object touches a cell edge or another object. One object per cell, all at the same scale and centred, ordered row by row, left to right. No grid lines, no borders, no text, no numbers, no labels.
Hand-painted fantasy RPG item icons in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading, clear readable silhouette, friendly rather than scary (for a family game with an 8-year-old), plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself.
All items are plain and unenchanted: no glow, no magic effects, no coloured gems, very little ornament. Simple neutral materials only: bare grey steel, plain brown wood and leather, undyed cloth. They will be recoloured later, so keep colours neutral.
Row 1: a short dagger; a single-bladed battle axe; a heavy war hammer; a long spear.
Row 2: a slender magic wand; a wooden crossbow; a leather quiver full of arrows; a spiked wooden club.
Row 3: an open-faced iron helmet; a steel breastplate; a chainmail shirt; a single leather gauntlet.
Row 4: a pair of leather boots; a pendant amulet on a chain; a leather belt with buckle; a small coin pouch tied with string.
```

### Waarom neutraal

Materiaal en betovering legt de app er later overheen (een kleurfilter voor brons, zilver of goud; een gloed voor vuur, ijs of gif). Wat de generator er zelf in schildert, blijft altijd zichtbaar. Daarom zijn de voorwerpen op vel 1 en 2 kaal: grijs staal, bruin hout en leer, geen gloed, geen gekleurde stenen. De edelsteen is wit-blauw, zodat elke tint erop werkt.

## Vel 2b — Materialen die een filter niet kan maken (`icoon/`, 4×4)

**Achtergrond: ZWART.** In de app staat dit op: rugzak, buitscherm, kamp en snelbalk: donkere omlijsting. Een eventueel randje valt daar weg tegen het donker.

Alleen voor voorwerpen die er echt anders uitzien dan "hetzelfde ding in een andere kleur": een andere vorm of oppervlak. Brons, zilver, goud en zwart staal hoeven hier niet: dat doet het filter.

| | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| **A** | zwaard-hout | zwaard-bot | dolk-obsidiaan | zwaard-kristal |
| **B** | staf-kristal | staf-bot | staf-tak | toverstok-hout |
| **C** | schild-hout | schild-huid | schild-kristal | harnas-leer |
| **D** | knots-bot | boog-hoorn | ring-hout | amulet-tand |

```text
A sprite sheet: a square image (1:1) divided into an even 4×4 grid of equal square cells, with generous empty black margin around each object so no object touches a cell edge or another object. One object per cell, all at the same scale and centred, ordered row by row, left to right. No grid lines, no borders, no text, no numbers, no labels.
Hand-painted fantasy RPG item icons in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading, clear readable silhouette, friendly rather than scary (for a family game with an 8-year-old), plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself.
All items are plain and unenchanted: no glow, no magic effects, little ornament. The material must be clearly visible from its shape and surface.
Row 1: a wooden practice sword carved from one piece; a sword made of bone, pale and knobbly; a black glassy obsidian dagger with chipped edges; a sword of clear, faceted crystal (colourless, unlit).
Row 2: a straight staff of clear crystal (colourless, unlit); a staff made of long bones bound with cord; a rough forked branch used as a staff, with a few leaves; a slender wooden wand.
Row 3: a plain wooden plank shield; a shield of stretched animal hide on a frame; a shield of clear crystal (colourless, unlit); a brown leather armour vest.
Row 4: a club made from a large bone; a short bow made of curved horn; a ring carved from wood; a pendant made of a single large animal tooth on a cord.
```

## Vel 3 — Acties en spreuken (`icoon/`, 4×4)

**Achtergrond: WIT.** In de app staat dit op: actiekaarten en talentkaarten: perkament (klein ook in de donkere beurtbalk, maar daar is het te klein om een randje te zien). Een eventueel licht randje valt daar weg tegen het perkament.

Talentkaarten lenen deze beelden. Effecten, geen voorwerpen: dus "een gebaar of uitbarsting", zonder personage.

| | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| **A** | aanval | vuurbal | ijspijl | bliksem |
| **B** | genees | zegen | beschermen | schildslag |
| **C** | strijdkreet | teleport | kikker | gif |
| **D** | wind | aarde | schaduw | groei |

```text
A sprite sheet: a square image (1:1) divided into an even 4×4 grid of equal square cells, with generous empty white margin around each object so no object touches a cell edge or another object. One emblem per cell, all at the same scale and centred, ordered row by row, left to right. No grid lines, no borders, no text, no numbers, no labels, no characters or people.
Hand-painted fantasy RPG spell and skill icons in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading with a gentle magical glow, clear readable silhouette, friendly rather than scary (for a family game with an 8-year-old), plain flat pure white background (#ffffff). No cast shadows, no ground, nothing spilling onto the background. No religious symbols (no crosses, pentagrams or stars of David).
Row 1: two crossed swords with a slash streak (attack); a blazing fireball; a sharp shard of ice flying; a forked lightning bolt.
Row 2: a soft green glow with a leaf and sparkles (healing); a beam of warm golden light from above with sparkles (blessing); a translucent blue dome of protection; a shield with an impact burst (shield bash).
Row 3: an open shouting war horn with sound waves (battle cry); a swirling purple portal with sparkles (teleport); a cute green frog with a tiny magic sparkle (polymorph); a dripping green poison drop with a bubble.
Row 4: a curling gust of wind; a cracked rock bursting from the ground; a dark purple wisp of shadow; a green upward arrow made of vines (growth / upgrade).
```

## Vel 4 — Toestanden (medaillons, `icoon/toestand-*`, 4×4)

**Achtergrond: ZWART.** In de app staat dit op: naast helden en monsters in de donkere beurtbalk. Een eventueel randje valt daar weg tegen het donker.

Kleine ronde schijfjes die bij een held of monster staan. Ze moeten op 48 px nog leesbaar zijn: één simpel symbool.

| | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| **A** | gif | verdoofd | bevroren | slaap |
| **B** | brandend | vliegend | weerstand | kikker |
| **C** | versneld | sterker | gezegend | bang |
| **D** | onzichtbaar | bloeden | verzwakt | geregenereerd |

```text
A sprite sheet: a square image (1:1) divided into an even 4×4 grid of equal square cells, with generous empty black margin around each medallion so none touches a cell edge or another. One round medallion per cell, all exactly the same size and centred, ordered row by row, left to right. No grid lines, no borders, no text, no numbers, no letters.
Each medallion: a dark round disc with a thin gold rim, and in the centre ONE bold, simple painted symbol that stays readable at very small size. Cosy hand-painted board-game style, late-1990s fantasy computer game look, warm muted colours, soft shading, cheerful and family-friendly.
Plain flat pure black background (#000000). Light every medallion with a soft warm rim light along its edges. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the medallion itself.
Row 1: a green droplet; three small yellow stars in a circle; a white-blue snowflake; a sleepy crescent moon.
Row 2: an orange flame; a white feathered wing; a grey stone shield; a smiling green frog face.
Row 3: a blue boot with speed lines; a red flexed arm; a golden sun with rays; a pale round face with big round surprised eyes.
Row 4: a faint dotted outline of an eye; a single red droplet; a grey downward arrow with a crack; a green heart made of leaves.
```

Eerste versie werd geweigerd. Waarschijnlijk door de combinatie van een kind ("8-year-old") met woorden als *bleeding*, *scared* en *weakened*. Deze versie noemt geen leeftijd en beschrijft alleen wat je ziet (rode druppel, verbaasd gezicht), niet wat het betekent. Wordt hij nog geweigerd, laat dan rij 4 weg en maak die later apart.

Rij A (gif, verdoofd, bevroren, slaap) bestaat al uit het MM7-HUD-werk; dit vel maakt ze opnieuw, in dezelfde stijl als de rest.

## Vel 5 — Drankjes (`fles/`, 3×3)

**Achtergrond: ZWART.** In de app staat dit op: rugzak en snelbalk: donkere omlijsting. Een eventueel randje valt daar weg tegen het donker.

| | 1 | 2 | 3 |
| --- | --- | --- | --- |
| **A** | leven1 | leven2 | leven3 |
| **B** | mana1 | mana2 | mana3 |
| **C** | gif | kracht | snelheid |

```text
A sprite sheet: a square image (1:1) divided into an even 3×3 grid of equal square cells, with generous empty black margin around each object so no object touches a cell edge or another object. One potion bottle per cell, standing upright, centred, ordered row by row, left to right. No grid lines, no borders, no text, no numbers, no labels.
Hand-painted fantasy RPG potion icons in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading, glass with soft highlights, cork stoppers, friendly for a family game with an 8-year-old, plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself.
Row 1: red healing potions in three sizes: a tiny round vial, a medium round flask, a large ornate bottle.
Row 2: blue mana potions in the same three bottle shapes and sizes as row 1.
Row 3: a green bubbling potion; an orange potion in a square bottle; a pale yellow fizzing potion in a tall thin bottle.
```

## Vel 6 — Helden en avatars (`wezen/`, 3×3)

**Achtergrond: ZWART.** In de app staat dit op: heldenboek, beurtbalk en monsterbeurt: donker venster. Een eventueel randje valt daar weg tegen het donker.

Portretten: hoofd en schouders, iets naar links gekeken. 3×3 geeft 9 avatars per keer; wil je ze scherper, vraag dan 2×2 met vier ervan.

| | 1 | 2 | 3 |
| --- | --- | --- | --- |
| **A** | tovenaar | strijder | heks (ijsheks) |
| **B** | jager | genezer | dief |
| **C** | druïde | ridder | bard |

```text
A character sheet: a square image (1:1) divided into an even 3×3 grid of equal square cells, with generous empty black margin around each portrait so no portrait touches a cell edge or another portrait. One portrait per cell, all at the same scale, head and shoulders, facing slightly left, ordered row by row, left to right. No grid lines, no borders, no frames, no text, no labels.
Hand-painted fantasy RPG character portraits in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading, clear readable silhouette, friendly and heroic rather than scary (for a family game with an 8-year-old), plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself. A varied group: mixed ages, genders and skin tones.
Row 1: a kind old wizard with a long beard and a pointed hat; a young sturdy warrior in a dented iron helmet; a cool ice witch with frosty white hair and a pale blue hood.
Row 2: a hooded ranger with a bow over the shoulder; a gentle healer with a herb satchel and a simple circlet (no religious symbols); a grinning rogue with a dark scarf over the mouth pulled down.
Row 3: a druid with antlers woven into a crown of leaves; a knight in shining plate armour, helmet under the arm so the face shows; a cheerful bard with a feathered cap and a lute strap.
```

**Vel 6b — volken als avatar** (dezelfde prompt, regels vervangen):

```text
Row 1: an elf archer with long pointed ears; a broad bearded dwarf smith; a cheerful halfling with curly hair.
Row 2: a small clever gnome with goggles on the forehead; a friendly half-orc with small tusks; a lizardfolk scout with a feathered headband.
Row 3: a catfolk adventurer with green eyes; a young merfolk with fin-like ears; a tall centaur seen from the chest up.
```

## Vel 7 — Familiars (`wezen/`, 3×3)

**Achtergrond: ZWART.** In de app staat dit op: heldenboek en kamp: donker venster. Een eventueel randje valt daar weg tegen het donker.

| | 1 | 2 | 3 |
| --- | --- | --- | --- |
| **A** | uil | kat | raaf |
| **B** | vos | pad | slang |
| **C** | draakje | geestlicht | wolf |

```text
A character sheet: a square image (1:1) divided into an even 3×3 grid of equal square cells, with generous empty black margin around each animal so none touches a cell edge or another. One small magical companion animal per cell, all at the same scale, three-quarter view, sitting or standing so its feet are at the bottom of the cell, ordered row by row, left to right. No grid lines, no borders, no text, no labels.
Hand-painted fantasy RPG art in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading, clear readable silhouette, cute and friendly (for a family game with an 8-year-old), plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself.
Row 1: a wise brown owl; a black cat with bright eyes; a glossy black raven.
Row 2: a red fox; a fat warty toad; a small green snake coiled up.
Row 3: a tiny baby dragon the size of a cat; a floating ball of soft blue light with a sleepy face; a grey wolf pup.
```

## Vel 8 tot en met 11 — Monsters (`wezen/`, 3×3)

**Achtergrond: ZWART.** In de app staat dit op: monsterkaart: het portret staat in een donkerrood venster, ook op de perkamenten kaart. Een eventueel randje valt daar weg tegen het donker.

Hele figuur, voeten onderaan de cel (de app lijnt onderaan uit). Deze sleutels volgen `docs/bestiary-prompts.md`. Eén basisvel per groep; maat en tint maken er in de app meer van (een trol wordt ook goblin en bergreus).

**Basisprompt** (vervang de drie Row-regels per vel):

```text
A creature sheet: a square image (1:1) divided into an even 3×3 grid of equal square cells, with generous empty black margin around each creature so none touches a cell edge or another. One creature per cell, full body, three-quarter view, standing with its feet at the bottom of the cell, each drawn to fill its cell (do not keep real-world scale between cells), ordered row by row, left to right. No grid lines, no borders, no text, no labels, no gore.
Hand-painted fantasy RPG monster art in the style of late-1990s classic computer RPGs: warm muted colours, soft painterly shading, clear readable silhouette, a little menacing but never gruesome (for a family game with an 8-year-old), plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself.
```

**Vel 8 — volken** (`human, elf, dwarf / halfling, gnome, goblin / hobgoblin, orc, kobold`)
```text
Row 1: an ordinary adult human villager-fighter; a slender elf with long pointed ears and a bow; a short broad bearded dwarf with an axe.
Row 2: a cheerful small halfling with bare feet; a tiny curious gnome with a big nose; a small sneaky green goblin with a rusty knife.
Row 3: a disciplined hobgoblin soldier in red-brown armour; a broad tusked grey-green orc warrior; a small scrappy lizard-like kobold with a spear.
```

**Vel 9 — reuzen en beestmensen** (`ogre, troll, giant / cyclops, lizardfolk, ratfolk / catfolk, minotaur, centaur`)
```text
Row 1: a huge hungry ogre with a tree-trunk club; a long-armed troll with bark-like hide; a giant in furs carrying a boulder.
Row 2: a one-eyed cyclops shepherd; a scaled lizardfolk swamp warrior; a hunched whiskered ratfolk sneak.
Row 3: a graceful catfolk with claws; a bull-headed minotaur with an axe; a centaur archer.
```

**Vel 10 — vliegers en fabeldieren** (`merfolk, harpy, werewolf / dragon, wyvern, gryphon / unicorn, basilisk, giant-spider`)
```text
Row 1: a merfolk with a fish tail resting on a rock; a harpy with wings for arms; a werewolf on two legs.
Row 2: a great red dragon, wings half open; a two-legged wyvern with a stinger tail; a gryphon, eagle front and lion back.
Row 3: a white unicorn; a basilisk (eight-legged lizard); a giant spider.
```

**Vel 11 — ondoden en magische wezens** (`skeleton, zombie, ghost / vampire, lich, pixie / treant, golem, slime`)
```text
Row 1: a rattling skeleton warrior with a shield; a shambling grey zombie in rags (not gory); a translucent floating ghost.
Row 2: a pale vampire noble in a high-collared cape; a lich, a robed skeletal sorcerer with a glowing staff; a tiny pixie with dragonfly wings.
Row 3: a walking tree-giant with a bark face; a walking stone golem; a green gelatinous slime blob.
```

**Vel 11b — rest** (`imp, fire-elemental` + vrije cellen voor eigen monsters van je zoon)
```text
Row 1: a small red mischievous imp with bat wings; a fire elemental made of living flame; an ice elemental made of jagged ice.
Row 2: a giant bat; a giant rat; a giant beetle.
Row 3: a wolf; a bear; a wild boar.
```

## Vel 12 — Grimoire-sigils (`icoon/sigil-*`, 4×4)

**Achtergrond: WIT.** In de app staat dit op: grimoire: perkament. Een eventueel licht randje valt daar weg tegen het perkament.

Inkttekens voor in het spreukenboek: géén kleur, géén schaduw, zodat de app ze kan laten gloeien en vervagen.

```text
A sheet of magical sigils: a square image (1:1) divided into an even 4×4 grid of equal square cells, with generous empty white margin around each sigil. One sigil per cell, centred, all the same size, ordered row by row, left to right. No grid lines, no text, no letters, no numbers.
Each sigil: an original hand-inked magical glyph in black ink, drawn with a quill: interlocking circles, arcs, small runes-like marks and dots, symmetrical and elegant, clearly different from each other. Pure black ink on plain flat white, no colour, no shading, no paper texture. No religious or occult symbols: no crosses, no pentagrams, no hexagrams, no stars of David.
Themes, row by row: fire, ice, lightning, wind / healing, blessing, protection, light / poison, shadow, sleep, fear / earth, growth, teleport, transformation.
```

Voor sigils is het "zwarte" vel niet nodig: zwarte inkt op wit is met één drempel al transparant te maken.

## Vel 16 — Omlijsting: ornamenten van metaal (`rand/`, 3×3)

**Achtergrond: ZWART.** In de app staat dit op: de donkere omlijsting van panelen, knoppen, titels en banden. Een eventueel randje valt daar weg tegen het donker. **Vraag hier wél ook de witte versie** (werkwijze stap 4): de diepe groeven in donker metaal zijn bijna zwart en zouden anders als gaten wegvallen.

Negen stukken die samen alle omlijstingen aankleden. De rechte randen blijven de dunne CSS-lijn; alleen hoeken, kronen en zettingen zijn beeld. Elk stuk wordt in de app gespiegeld (alleen links ↔ rechts), geschaald en getint (gewoon, goud = gekozen of aan de beurt, rood = monster). Daarom:

- **Licht recht van boven.** Dan klopt het licht na links-rechts spiegelen nog. Boven-onder spiegelen kan niet (reliëf lijkt dan ingedrukt), dus onder krijgt een eigen stuk.
- **Donker, neutraal brons.** Goud is in Nevel een betekenis; de app maakt het goud met een tint, alleen waar het hoort.
- **Rails die recht ophouden.** Elk stuk loopt uit in een dunne rechte rail met een vlakke snede, zodat de CSS-lijn er naadloos op aansluit.
- **Geen slagschaduw.** Die zet de app eronder met `drop-shadow`, zodat hij altijd dezelfde kant op valt.

| | 1 | 2 | 3 |
| --- | --- | --- | --- |
| **A** | hoek-groot-boven (linksboven) | hoek-groot-onder (linksonder) | kroon-boven |
| **B** | kroon-onder | medaillon-ring | edelsteen |
| **C** | hoek-klein (linksboven) | lijn-eind (rechts) | band-eind (rechts) |

```text
A sprite sheet: a square image (1:1) divided into an even 3×3 grid of equal square cells, with generous empty black margin around each object so no object touches a cell edge or another object. One object per cell, all at the same scale and centred, ordered row by row, left to right. No grid lines, no borders, no text, no numbers, no labels.
Hand-painted ornamental metalwork pieces for a dark fantasy game interface, in the style of late-1990s classic computer RPG interfaces: separate building blocks, never an assembled frame. Material: aged, dark, slightly blackened bronze with deep engraved lines, raised embossed relief, gothic scrollwork and pointed leaf shapes, finely worn edges. Keep the colour neutral and desaturated, medium-dark brown-bronze with only subtle warm highlights, no bright gold, no chrome, no silver: the pieces will be recoloured later. Front-facing orthographic view, flat like a relief, no perspective.
Lighting: soft light coming from DIRECTLY ABOVE (not from the left or right), identical for every piece, so each piece looks correct when mirrored left to right.
Every rail is a thin straight bar of the same thickness in every piece, and wherever a piece must connect to a border line, that rail ends in a clean flat straight cut.
Plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself. No religious symbols: no crosses, no fleur-de-lis, no pentagrams, no stars of David. No skulls, no wings, no faces.
Row 1: a large ornate TOP-LEFT frame corner: an L-shape with a richly carved corner piece, one thin rail running to the right along the top and one thin rail running down along the left, both ending in flat cuts, the open inner side towards the bottom right; a large ornate BOTTOM-LEFT frame corner in the same design: one thin rail running to the right along the bottom and one running up along the left, both ending in flat cuts, the open inner side towards the top right; a TOP-CENTRE crest ornament, perfectly symmetrical left to right, a pointed gothic crest rising upwards from a thin horizontal rail that runs out to both sides and ends in flat cuts, flat underside.
Row 2: a BOTTOM-CENTRE ornament, perfectly symmetrical left to right, smaller and simpler than the crest, hanging downwards from a thin horizontal rail that runs out to both sides and ends in flat cuts, flat top side; an empty round medallion ring of carved bronze, moderately thick, the centre completely empty and pure black; a single round faceted deep red gemstone held in a small bronze claw setting.
Row 3: a SMALL, SIMPLE TOP-LEFT frame corner with few bold details that stay readable at tiny size, one short rail to the right and one short rail downwards, both ending in flat cuts; a horizontal LINE ENDING: a thin rail entering from the left with a flat cut on its left end, finishing on the right in a pointed leaf-shaped spear tip; the RIGHT END of a horizontal metal banner plate: a short straight band of flat bronze plate, open on the left side with a flat vertical cut, finishing on the right in a notched swallow-tail point.
```

In de app (15 december 2026): `::before` draagt de twee linkerhoeken en de rails boven, onder en links; `::after` dezelfde hoeken en linkerrail, gespiegeld. De rechte rand is de rail zelf, uit de hoek geknipt (`rail-*`, via `"rails"` in `vellen.json`) en over de lengte uitgerekt; de CSS-rand is doorzichtig. Kleine elementen krijgen `hoek-klein` boven en dezelfde, boven-onder gespiegeld, onder (`hoek-klein-onder`; op knopmaat valt het omgekeerde licht niet op). Geen `drop-shadow` op de hoeken: een filter boven de bewegende mist liet de rand flikkeren.

Opslaan als `art/ruw/vel16_zwart.png` en `art/ruw/vel16_wit.png`. In `tools/vellen.json` staat dit vel met `"strak": true`: de stukken worden niet in een vierkant gezet maar strak en op ware grootte bijgesneden, zodat een rail precies op de beeldrand eindigt en de CSS-lijn er naadloos op aansluit.

De eerste ronde (15 december 2026) is goed gelukt: zwart en wit liggen pixel-exact op elkaar, het licht komt van boven, en alle rails eindigen in een vlakke snede. Let wel op twee dingen. De rails van de hoeken zijn dikker (~12 px op het vel) dan die van de kronen en het lijn-eind (~8 px), dus schaal elk stuk apart zodat zijn rail op de lijndikte past. En de twee grote hoeken hebben een iets ander ontwerp (de hoek onder heeft een punt die het paneel in steekt).

## Vel 17 en 18 — De rest van de interface in hetzelfde brons (`rand/`, 3×3)

Vel 16 kleedt alleen de omlijsting aan. De rest van het gevechtsscherm is nog vlakke CSS: dunne beige lijnen, gestippelde vakken, een gouden pil als knop. Daardoor voelt het scherm als twee stijlen. Deze twee vellen geven elk overgebleven onderdeel hetzelfde gegoten brons. Vel 17 is het gevechtsscherm (dat zie je de hele avond); vel 18 de panelen en bediening.

**Maak ze in hetzelfde Gemini-gesprek als vel 16**, direct erna, zodat materiaal, licht en raildikte gelijk blijven. De prompts verwijzen daar ook naar. Zelfde werkwijze: **zwart én wit**, opslaan als `art/ruw/vel17_zwart.png` + `vel17_wit.png` (en 18), knippen met `"strak": true`.

Wat deze stukken extra moeten kunnen:

- **Uitrekbaar (9-slice).** Knoppen, balken, vakken en lijsten hebben elke maat. Daarom: alle versiering in de hoeken of uiteinden, en **lange, kale, rechte middenstukken**. De app rekt alleen die middenstukken op (`border-image`); de hoeken blijven scherp.
- **Leeg van binnen.** Het binnenvlak is helemaal zwart (wordt doorzichtig). De app zet er zelf het donkere vlak, de tekst, het portret of de balk in.
- **Zelfde rail.** Waar een stuk een rand heeft, is dat dezelfde dunne rail als op vel 16. Dan sluit alles op elkaar aan.

### Vel 17 — Gevechtsscherm

| | 1 | 2 | 3 |
| --- | --- | --- | --- |
| **A** | portret-boog | portret-klein | balk-koker |
| **B** | knop-plaat | hoofdknop | vak |
| **C** | munt | cartouche | leeg-hoek |

| Stuk | Vervangt | Hoe in de app |
| --- | --- | --- |
| portret-boog | de gouden 2 px-lijn om de held aan de beurt (`.portret2`) | 9-slice; spitsboog bovenaan, rest rechte rail |
| portret-klein | de lijn om de vriendkaartjes (`.lijst.kp`) en kleine portretten | 9-slice, dun |
| balk-koker | de kale buis om leven en mana (`.vbalk`) | 9-slice in de lengte; de app vult hem met rood of blauw |
| knop-plaat | Rugzak, Groei, Lezen, Drinken: alle `.lijnknop` en `.lijst.zk` | 9-slice in de breedte |
| hoofdknop | de gouden pil "Beurt klaar" / "Op tafel" (`.goudknop`) | 9-slice; getint goud, want dit is de knop voor wie aan de beurt is |
| vak | rugzak-, gordel- en uitrustingsvakken (`.vak`, `.leegvak`) | vast vierkant, geschaald |
| munt | de rondjes van de beurtvolgorde (`.volg i`) en de portretten bij "geven aan" | geschaald; dun, veel lichter dan de medaillonring |
| cartouche | het label "Ronde 1", het zwaarte-label, het intentiebordje boven een monster | 9-slice in de breedte |
| leeg-hoek | de stippellijnen van lege plekken ("+ monster", lege vakken) | één hoekbeugel, 4× gespiegeld: samen een open kader zonder lijn ertussen |

```text
A sprite sheet: a square image (1:1) divided into an even 3×3 grid of equal square cells, with generous empty black margin around each object so no object touches a cell edge or another object. One object per cell, all at the same scale and centred, ordered row by row, left to right. No grid lines, no borders, no text, no numbers, no labels.
More separate building blocks for the same dark fantasy game interface as the previous sheet, in exactly the same material, lighting and rail thickness: aged, dark, slightly blackened bronze with engraved lines, raised relief, gothic leaf shapes, finely worn edges. Neutral, desaturated medium-dark brown-bronze with only subtle warm highlights, no bright gold, no chrome, no silver: the pieces will be recoloured later. Front-facing orthographic view, flat like a relief, no perspective. Soft light coming from DIRECTLY ABOVE, identical for every piece.
These pieces will be stretched by the game (nine-slice): put all ornament in the corners or at the ends, and make every middle section a LONG, PLAIN, STRAIGHT rail of constant thickness with no ornament at all. Every frame is open: the inside is completely empty and pure black, with nothing behind it.
Plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself. No religious symbols: no crosses, no fleur-de-lis, no pentagrams, no stars of David. No skulls, no wings, no faces.
Row 1: a tall upright portrait frame (about 3:4) made of thin rail, with a pointed gothic arch at the top and small carved corner pieces at the two bottom corners, the long straight sides plain, the inside empty; a small square portrait frame of thin rail with only a tiny carved knot at each of the four corners, very light and delicate, the inside empty; a long vertical gauge housing like an empty tube holder: two thin parallel vertical rails with a small carved cap at the top and a small carved foot at the bottom, the long middle plain and straight, the inside empty.
Row 2: a wide rectangular button plate (about 4:1) of thin rail with small carved corners and long plain straight top and bottom edges, the inside empty; a larger, heavier main button plate (about 4:1) with pointed, arrow-like left and right ends and a small round boss at each end, long plain straight top and bottom edges, the inside empty; a square inventory slot: a thin bevelled square frame with a tiny rivet in each corner, looking slightly recessed, the inside empty.
Row 3: a small round token ring, much thinner and plainer than a medallion, just a narrow bevelled ring with four tiny studs at the top, bottom, left and right, the centre empty; a small horizontal label plaque (cartouche, about 3:1) with rounded scroll-like ends curling inward, long plain straight top and bottom edges, the inside empty; a single small thin L-shaped corner bracket (top-left), two short arms of thin rail meeting in a tiny carved knot, both arms ending in flat cuts.
```

### Vel 18 — Panelen en bediening

| | 1 | 2 | 3 |
| --- | --- | --- | --- |
| **A** | tab-dicht | tab-open | lijn-midden |
| **B** | balk-liggend | schakel-goot | schakel-knop |
| **C** | knop-rond | intentie-bord | zegel |

| Stuk | Vervangt | Hoe in de app |
| --- | --- | --- |
| tab-dicht, tab-open | de tabs van heldenboek, winkel en grimoire (`.lijst.tab`, `.groeptabs`) | 9-slice in de breedte; de open tab sluit aan op het paneel |
| lijn-midden | het midden van de middenlijn en scheidingslijnen in panelen | middenstuk; links en rechts loopt de rail van vel 16 door, met `lijn-eind` aan de uiteinden |
| balk-liggend | XP- en meesterschapsbalk (`.balk`) | 9-slice in de breedte; liggend apart, want gedraaid klopt het licht niet |
| schakel-goot, schakel-knop | de aan/uit-schakelaar in ⚙ Spel (`.schakel`) | goot 9-slice, de knop schuift erin |
| knop-rond | de − en + van tellers (`.pm span`) | geschaald; de app zet het teken erin |
| intentie-bord | het rode bordje boven een monsterkaart (`.intentie`) | 9-slice in de breedte; getint rood |
| zegel | het "Verslagen"-stempel (`.stempel`) | geschaald; de app zet het woord erop |

```text
A sprite sheet: a square image (1:1) divided into an even 3×3 grid of equal square cells, with generous empty black margin around each object so no object touches a cell edge or another object. One object per cell, all at the same scale and centred, ordered row by row, left to right. No grid lines, no borders, no text, no numbers, no labels.
More separate building blocks for the same dark fantasy game interface as the previous sheets, in exactly the same material, lighting and rail thickness: aged, dark, slightly blackened bronze with engraved lines, raised relief, gothic leaf shapes, finely worn edges. Neutral, desaturated medium-dark brown-bronze with only subtle warm highlights, no bright gold, no chrome, no silver: the pieces will be recoloured later. Front-facing orthographic view, flat like a relief, no perspective. Soft light coming from DIRECTLY ABOVE, identical for every piece.
These pieces will be stretched by the game (nine-slice): put all ornament in the corners or at the ends, and make every middle section a LONG, PLAIN, STRAIGHT rail of constant thickness with no ornament at all. Every frame is open: the inside is completely empty and pure black, with nothing behind it.
Plain flat pure black background (#000000). Light every object with a soft warm rim light along its edges, so that dark parts stay clearly separated from the black background. Nothing may spill onto the background: no cast shadows, no haze, no glow beyond the object itself. No religious symbols: no crosses, no fleur-de-lis, no pentagrams, no stars of David. No skulls, no wings, no faces.
Row 1: a closed book tab seen from the front: a wide low frame of thin rail (about 3:1) with small carved top corners, open at the bottom where the two side rails end in flat cuts, the inside empty; the same tab but taller and with a small carved crest in the middle of the top edge, as the selected tab, open at the bottom with flat cuts, the inside empty; a horizontal divider centrepiece: a small carved diamond-shaped boss on a short thin rail that runs out to the left and right and ends in flat cuts.
Row 2: a long horizontal gauge housing (about 6:1): two thin parallel horizontal rails with a small carved cap at the left and right ends, the long middle plain and straight, the inside empty; a toggle switch track: a long rounded slot (about 2:1) framed by thin rail, the inside empty; a toggle switch knob: a small round domed bronze knob with a few engraved lines, solid, not hollow.
Row 3: a small round push button: a solid domed bronze disc with a raised bevelled rim and an empty flat centre (plain, no symbol); a small hanging sign plaque (about 3:1) with two tiny rings at the top corners and slightly pointed ends, the inside empty; a round wax seal in deep red wax with a cracked, uneven edge and a blank flat centre (no symbol, no letters).
```

### Wat al kan zonder nieuw beeld

De middenlijn ("Ronde 1") kan nu al de rail van vel 16 krijgen, met `lijn-eind` aan beide uiteinden. Dan gebruikt het gevechtsscherm dezelfde lijnen als de panelen, ook vóór vel 17 en 18 er zijn.

## Sfeer (één beeld, geen raster)

**`sfeer/perkament.webp`** — kaarttextuur
```text
A seamless tileable texture of old damaged parchment, colour around #c4ab7c, soft stains, faint water marks, subtle fibres, evenly lit, no burnt edges, no text, no objects, no border, flat top-down scan. Square 1:1.
```
(De verbrande randen tekent de app per kaart; de textuur zelf moet naadloos zijn.)

**`sfeer/tafel.webp`** — ondergrond met mist
```text
A very dark, almost black background (#0d0b0a) with soft drifting dark grey-blue mist clouds, subtle and calm, low contrast, no objects, no light sources, no text. Wide 16:10 image for a tablet.
```

## Stand (15 december 2026)

Ruwe vellen staan in `art/ruw/` (niet in git); `python tools/beeld.py` knipt ze, namen per cel in `tools/vellen.json`. Alle vellen hieronder zijn geknipt en staan in `packages/app/src/beeld/img/`.

| Vel | Wat | In de app |
| --- | --- | --- |
| 1, 2, 2b | uitrusting, basis en materialen | gekoppeld; 2b via `materials.json` → `icons` (hout, elfenhout, leer, bot, drakenbot, obsidiaan, kristal): een eigen materiaalicoon gaat voor de tint |
| 3 | acties en spreuken | gekoppeld |
| 4 | 16 toestand-medaillons (`icoon/toestand-*`) | gekoppeld aan de effecten |
| 5 | drankjes | gekoppeld |
| 6, 6b, 7 | helden, volken, familiars | helden en uil gekoppeld |
| 6-groei, 6-gewond, 6-ko, 7-ko | helden bij niveau omhoog (stralend, met gloed), gewond, bewusteloos; familiars bewusteloos (`wezen/<naam>-groei`, `-gewond`, `-ko`) | gekoppeld: `-ko` bij 0 leven, `-gewond` onder 1/3 leven, `-groei` zolang een talent klaarligt |
| 8 – 11b | monsters | gekoppeld via het bestiarium |
| 12 (5 vellen) | 80 sigils, 10 scholen × 8 (`icoon/sigil-<school>-<spreuk>`), inkt | **nog niet**: de grimoire is er nog niet |
| 13 | 81 uitrustingsvarianten in oplopende pracht (`icoon/zwaard-1` … `buidel-8`) | gekoppeld aan zeldzaamheid via `content/armory/icon-variants.json` (per basisicoon één beeld per zeldzaamheid); de rest is reserve |
| 14 | zwaard, schild, boog, staf in 4 graden (`-gewoon`, `-fijn`, `-magisch`, `-duister`) | gekoppeld aan zeldzaamheid (fijn = ongewoon, magisch = zeldzaam, duister = legendarisch) |
| 15 | 9 treffer-effecten over een portret (`icoon/treffer-*`, zwart + wit = exacte doorzichtigheid) | gekoppeld: bij elke klap licht het effect kort op over het portret, gekozen uit de reden (vuur, ijs, gif, bliksem, wind, pijl, steen, magie; anders snee) |
| 16 | 9 ornamenten voor de omlijsting (`rand/hoek-groot-boven` … `band-eind`, zwart + wit, strak bijgesneden) | gekoppeld in `stijl/nevel.css`: hoeken op elke `.lijst` (groot op panelen, kamp en monsterbeurt; klein op de rest), ring om de ronde icoonknoppen, tint brons/goud/rood. Kroon, edelsteen, lijn-eind en band-eind nog niet in gebruik |
| 17 | gevechtsscherm in brons (`rand/portret-boog` … `leeg-hoek`, zwart + wit, plus getinte en gespiegelde varianten via `"rails"`) | gekoppeld in `stijl/nevel.css` (9-slice met `border-image`): hoofdknop op elke `.goudknop`, knopplaat op `.lijnknop` en `.lijst.zk`, vak, munten in de beurtvolgorde, cartouche om zwaarte en intentie, middenlijn met rail en speerpunten, hoekbeugels om lege plekken. **Nog niet:** portret-boog, portret-klein en balk-koker (de nieuwe groepsbalk is nog in aanbouw). Let op: de knopen in portret-klein en leeg-hoek lijken op een triquetra |
| 18 | panelen en bediening: tabs, liggende balk, schakelaar, ronde knop, hangbordje, zegel | **ontbreekt** (zwart én wit) |
| 19, 20 | 18 plekken voor het rustscherm (`plek/kampvuur` … `plek/wachttoren`), donker, voet onderaan; prompts in `docs/rustscherm.md` | klaar, nog niet in gebruik (wacht op het nieuwe rustscherm) |
| sfeer-land | donkere landschappen (`sfeer/land-woud`, `-kust`, `-heuvels`) | klaar, nog niet in gebruik; bergen, woestijn, sneeuw, moeras, vlakte nog te maken |
| sfeer | perkament en mistachtergrond | gekoppeld (automatisch) |

## Volgorde van maken

1. Vel 1 (16 basisiconen) — vervangt de meeste tekeningen in één keer. Vel 2b pas als de buit om zulke materialen vraagt.
2. Vel 6 en 7 (helden, familiars) — die zie je de hele avond.
3. Vel 8 en 9 (monsters) en vel 4 (toestanden).
4. De rest als er credits over zijn.
