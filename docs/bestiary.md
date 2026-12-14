# The Universal Bestiary

*Design document — 110 species (38 on 13 December 2026, 72 more on 14 December 2026), shown in the Heldenbord monster carousel.*

## 1. Goal

A single, universal catalogue of fictional life forms, gathered from as many fantasy, science-fiction and other fictional worlds as possible: Tolkien, Warhammer, Warcraft, The Elder Scrolls, LEGO, Pirates of the Caribbean, The Witcher, Dungeons & Dragons, folklore and countless others.

- **One species, one profile.** Species that closely match each other are merged into one universal species. An Orc is an Orc, a Goblin is a Goblin and a Troll is a Troll, whatever world they come from.
- **Representative essence.** Each species gets one representative version built from the most typical traits across all sources. No franchise variants, no subspecies.
- **Comparable.** Every species has the same standardised stat profile, so a Goblin and a Dragon can be set side by side on strength, health, intelligence, speed, stamina, magic and more.
- **A construction kit.** Traits, attributes and abilities of different species can be combined into new hybrid life forms (§8).
- **Ruleset-neutral.** The bestiary does not know Heldenbord's rules. An *adapter* (§9) turns a profile into a Heldenbord monster; another ruleset can bring its own adapter.

The catalogue is English. The Heldenbord interface stays Dutch (CLAUDE.md §2); the adapter output uses the engine's Dutch field names.

## 2. Content policy

Heldenbord ships no protected content from other games (CLAUDE.md §1). The bestiary respects that by its very design:

- **Entries are archetypes**, named with generic folklore or descriptive names (Orc, Troll, Ratfolk, Catfolk, Lizardfolk), never with a trademarked species name. Franchise-specific species are *merged into* the archetype they resemble; they do not get their own entry.
- **Descriptions, numbers and traits are our own synthesis**, written fresh. Nothing is copied from a source (no stat blocks, no lore text).
- **`sources`** lists only the names of the worlds or traditions in which the archetype appears, as provenance for the merge. That is a factual reference, not content.
- **Family-friendly**, as everything in Heldenbord: no gore in descriptions, nothing adult (so no succubus or incubus).
- **Religious beings are in** (decided 14 December 2026): Angel, Demon, Devil, Hellhound, Feathered serpent, Rakshasa and Titan, as archetypes with the natures *celestial* and *fiend*. That is a choice for the catalogue; it does not change CLAUDE.md's rule that the grimoire shows no religious signs.
- **Real animals are in** (decided 14 December 2026): wolf, bear, rat, snake, constrictor, boar, bat, eagle, raven, crocodile, shark, lion, horse, mammoth, raptor and tyrannosaur, plus the game staples giant scorpion and giant crab. Giant versions of animals are not separate species: make them with `hybrid()` and a larger `size`.

## 3. Stat scale: The Elder Scrolls

Quantification follows the ranges of The Elder Scrolls (Morrowind / Oblivion): eight attributes on a 0–100 scale, Health / Magicka / Fatigue as derived pools, resistances and weaknesses as percentages, and a creature level as threat indicator. It is a familiar, fine-grained scale with plenty of room between a rat and a god.

### 3.1 Attributes (0–100, creatures up to 200)

| Attribute | Code | Measures |
| --- | --- | --- |
| Strength | `str` | physical power, melee damage, carrying |
| Intelligence | `int` | reasoning, learning, size of the magicka pool |
| Willpower | `wil` | resolve, resisting magic and fear, spellcasting focus |
| Agility | `agi` | dexterity, balance, dodging, aim |
| Speed | `spd` | movement and reaction speed |
| Endurance | `end` | constitution, health, resisting fatigue and poison |
| Personality | `per` | presence, charm, leadership |
| Luck | `lck` | fortune; affects everything a little. Default 40 |

**Anchors** (as in TES, where a starting character sits around 30–50 and 100 is the mortal peak):

| Value | Meaning | Example |
| --- | --- | --- |
| 0 | absent | Intelligence of a slime, Personality of a golem |
| 10 | vermin | Strength of a pixie |
| 25 | weak | a goblin's Willpower |
| **40** | **average adult human** | the baseline Human: 40 everywhere |
| 50 | trained | a dwarf's Strength |
| 60 | strong / gifted | an orc's Strength, a gnome's Intelligence |
| 75 | exceptional | a werewolf's Strength |
| 100 | mortal peak (TES cap for players) | a unicorn's Speed |
| 100–150 | monstrous | giant, golem, treant |
| 150–200 | legendary | dragon |

### 3.2 Pools: Health, Magicka, Fatigue

As in TES, creatures carry their **Health** as a direct value: a dragon simply has more of it than its Strength and Endurance would explain. Magicka and Fatigue use the Morrowind formulas.

| Pool | Rule | Anchors |
| --- | --- | --- |
| `health` | stored per species | human 50, orc 80, troll 220, giant 450, dragon 1500 |
| `magicka` | `int × magickaMultiplier` | multiplier 0 (no magic) · 0.5 (little) · 1.0 (human) · 1.5–2 (gifted) · 3 (a being of magic) |
| `fatigue` | `str + wil + agi + end` | human 160 |

The **magicka multiplier** is how magical ability is expressed, just like race and birthsign multipliers in TES. There is no separate "magic" attribute: magical aptitude = multiplier × Intelligence, magical resolve = Willpower, plus traits such as *Innate magic*.

When a profile has no `health` (for example a quick hybrid), the fallback is `(str + end) / 2 × size factor` (§3.4).

### 3.3 Resistances and weaknesses (percent)

TES style: a number from −100 to +100 per damage type. Positive is *resist* (75 = takes a quarter), 100 is immune, negative is *weakness* (−50 = takes 1.5×).

Types: `fire`, `frost`, `shock`, `poison`, `disease`, `magic`, `physical` (ordinary weapons; a high value means "only silver, magic or enchanted weapons really hurt it", as with Morrowind ghosts).

A species' final resistance = its own values + those of its traits, capped at −100…+100.

### 3.4 Level, size and body

- **`level`** (1–50): threat level as in TES creature lists. Rat-like vermin 1, goblin 2, orc 5, troll 12, giant 18, vampire 20, lich 30, dragon 40.
- **`size`**: `tiny` · `small` · `medium` · `large` · `huge` · `gargantuan`. Size factor for the health fallback: 0.25 · 0.6 · 1 · 2 · 4 · 8.
- **`body`**: body plan, e.g. `biped`, `quadruped`, `taur` (four legs, humanoid torso), `winged-quadruped`, `serpentine`, `octopod`, `amorphous`, `elemental`.
- **`attacks`**: natural or typical attacks with a damage range, as Morrowind creature records do: `{ "name": "claws", "damage": [10, 30], "type": "physical" }`.

## 4. Taxonomy

Three ranks — **domain → order → family** — so a species can be found by what it fundamentally *is*.

| Domain | Orders (families) |
| --- | --- |
| **Mortal** | Humanoid (Humankind, Elvenkind, Dwarvenkind, Smallfolk, Goblinkind, Giantkind) · Beastfolk (Reptilefolk, Mammalfolk, Avianfolk, Aquafolk, Amphibianfolk, Insectfolk, Hybridfolk) · Plantfolk (Fungus) · Beast (Arachnid, Crustacean, Cephalopod, Worm, Hybrid beast, Equine, Avian, Reptile) · Dragon (True dragon, Lesser dragon) · **Animal** (Canine, Ursine, Feline, Rodent, Serpent, Suine, Chiropteran, Avian, Reptile, Fish, Equine, Proboscidean, Dinosaur) |
| **Undead** | Corporeal (Animated dead, Barrow dead, Embalmed dead, Noble dead) · Incorporeal (Spirit dead) |
| **Fey** | Small fey · Nymph · Woodfolk · Crone · Plantkind |
| **Construct** | Animated (Golem, Gargoyle, Armour, Homunculus, Scarecrow) |
| **Elemental** | Primal (Fire, Air, Water, Earth, Genie) |
| **Ooze** | Amorphous (Slime) |
| **Aberration** | Mimics · Shapeshifters |
| **Celestial** | Host (Angel, Feathered serpent, Titan) |
| **Fiend** | Lesser fiend (Imp) · Greater fiend (Demon, Devil, Rakshasa) · Fiendish beast (Hellhound, Nightmare) |

The domain follows from the creature's **nature** trait (living, undead, construct, elemental, spirit, celestial, fiend); orders and families are open lists that grow with the catalogue. *Animal* means a real (or once real) animal; *Beast* a monstrous one.

### 4.1 Merged creatures (aliases)

A creature that closely matches an existing species is not a new entry: its name goes into that species' `aliases`, and `findSpecies(name)` finds it. Examples: specter → Ghost, sprite → Pixie, merrow → Merfolk, duergar → Dwarf, drow → Elf, the giant kinds → Giant, all dragon colours → Dragon, troglodyte → Lizardfolk, mephit → Imp, azer and salamander → Fire elemental, xorn → Earth elemental, wererat and werebear → Werewolf, warg → Wolf, gnoll → Hyenafolk, kenku and aarakocra → Birdfolk. The validator refuses a name that belongs to two species.

### 4.2 Hybrids, not species

Dracolich (dragon × lich), half-dragon, death knight, demilich, drider, owlbear (owl × bear), dragon turtle, faerie dragon, pseudodragon and jackalwere are not entries: they are what the construction kit (§8) is for.

### 4.3 Left out

Creatures owned by one game company and found nowhere else (for example the beholder and mind flayer of D&D) are not in the catalogue, nor are one-game oddities without a counterpart elsewhere. At most they inspire a trait.

## 5. Traits

A trait is a reusable building block: a body part, sense, ability, weakness or behaviour. Traits are what makes the construction kit work.

```json
{ "id": "regeneration", "name": "Regeneration", "category": "ability",
  "description": "Wounds close on their own; fire or acid stops it for a while.",
  "resist": {}, "armor": 0, "hooks": ["effect:regeneratie"] }
```

| Field | Meaning |
| --- | --- |
| `category` | `nature` · `body` · `senses` · `ability` · `weakness` · `mind` · `behaviour` |
| `slot` | optional; traits with the same slot exclude each other (one hide, one pair of wings, one breath, one nature) |
| `excludes` | other trait ids that cannot be combined with this one |
| `resist` | resistances it adds (§3.3) |
| `armor` | natural armour points (Heldenbord: + defence) |
| `hooks` | what a ruleset may hook into, e.g. `state:vliegend`, `action:vuuradem`, `effect:regeneratie`. Hooks a ruleset does not know are ignored. |

## 6. Species record

```json
{
  "id": "troll", "name": "Troll",
  "taxonomy": { "domain": "mortal", "order": "humanoid", "family": "giantkind" },
  "size": "large", "body": "biped", "level": 12,
  "attributes": { "str": 85, "int": 15, "wil": 40, "agi": 35, "spd": 40, "end": 90, "per": 10, "lck": 40 },
  "health": 220, "magickaMultiplier": 0,
  "resist": {},
  "traits": ["living", "regeneration", "thick-hide", "keen-senses"],
  "attacks": [{ "name": "claws", "damage": [10, 30], "type": "physical" }],
  "habitat": ["mountains", "forest", "caves"], "society": "solitary", "mind": "dim",
  "description": "Huge, long-armed brutes with a hide like old bark …",
  "sources": ["Norse folklore", "Tolkien", "D&D", "Warcraft", "The Elder Scrolls", "The Witcher"]
}
```

`mind`: `mindless` · `bestial` · `dim` · `sentient` · `brilliant`. `society`: `solitary` · `pack` · `tribal` · `civilised` · `hive`.

## 7. Merging: how a species is made

1. **Match.** Two creatures from different sources are the same species when they share body plan, rough size, nature (living, undead …) and ecological role. Name similarity alone is not enough: a Warhammer goblin and a Tolkien goblin match; a Warcraft troll (lanky, tusked, clever) and a Norse troll (huge, dim, turns to stone) match *as Troll* on body, regeneration and role, and the profile follows the majority.
2. **Attributes: the median** over the sources, not the mean, so one outlier franchise does not drag the profile. Rounded to 5.
3. **Traits: majority rule.** A trait enters the profile if it appears in more than half of the (weighted) sources. Iconic but rare traits (a troll turning to stone in daylight) do *not* make it in when the majority lacks them; they remain available as building blocks for hybrids.
4. **One name**: the most widespread generic name.
5. **No variants.** Fire trolls, cave trolls and sea trolls are not separate species; they are hybrids or traits (§8).

## 8. The construction kit: hybrids

`hybrid(a, b, options)` makes a new species from two parents. Deterministic: same input, same creature.

| Part | Rule |
| --- | --- |
| Dominance | `weight` (0–1, default 0.5) is the share of parent A. The parent with the larger share is dominant; on a tie, A |
| Attributes | weighted average, rounded to 5; per attribute you may take one parent's value (`take: { "str": "b" }`) |
| Health | weighted average; then × the size factor ratio if the size changes |
| Magicka multiplier, level | weighted average (level rounded) |
| Size, body, nature | from the dominant parent, unless given in `options` |
| Traits | union of both parents. Within a `slot`, the dominant parent's trait wins; `excludes` are honoured; `options.add` / `options.remove` adjust; at most 8, dominant parent first |
| Resistances | species values weighted; trait resistances follow the chosen traits |
| Attacks | both parents' attacks, the two strongest kept |
| Name | `options.name`, otherwise "Troll-dragon" style |

Example: Troll × Dragon (weight 0.6) = a large, regenerating, fire-breathing brute with wings and scales, level ~23. Swap the weight and you get a dragon with a troll's hide and regeneration.

## 9. Adapter: Heldenbord monster

`toHeldenbord(species)` produces a monster record for `standaard.json`. All numbers are **filler formulas** (as agreed: the real formulas are backend work for later), chosen so the existing monsters come out about right.

| Heldenbord | Formula | Human · Goblin · Giant |
| --- | --- | --- |
| `leven` (1–30) | `round(0.75 × √health)` | 5 · 4 · 16 |
| `kracht` (0–12) | `round((str − 30) / 10)` | 1 · 1 · 9 |
| `verdediging` (0–12) | `round((agi − 30) / 15) + armor` | 1 · 1 · 0 |
| `snelheid` (0–8) | `round(spd / 10) + 2` | 6 · 7 · 7 |
| `aanvalssnelheid` (−5–15) | `round((agi + spd − 60) / 10)` | 2 · 4 · 1 |
| `mana` (0–60) | `round(magicka / 5)` | 8 · 2 · 0 |
| `reductie` (0–0.9) | `physical resist / 100` | 0 · 0 · 0 |
| weapon damage (1–8) | `round(average of strongest attack / 8)` | 1 · 1 · 4 |
| `xp` | `1 + round(1.5 × level)` | 3 · 4 · 28 |
| `zwak` / `bestand` | damage types with resist ≤ −50 / ≥ 50 | |
| attribute bonuses (engine.md §3.1, −1…+5) | `round((x − 40) / 12)`: kra=str, beh=agi, uit=end, ver=int, wij=wil, uis=per | |

## 10. Where it lives

| What | Where |
| --- | --- |
| Species | `packages/engine/content/bestiary/species.json` |
| Traits | `packages/engine/content/bestiary/traits.json` |
| Code (types, validation, derived pools, hybrid, adapter) | `packages/engine/src/bestiary.ts` |
| Tests | `packages/engine/test/bestiary.test.ts` |
| Image prompts | `docs/bestiary-prompts.md`, generated by `packages/engine/scripts/prompts.ts` |
| Dutch names for the app (species and attacks) | `packages/engine/content/bestiary/names-nl.json`, `attacks-nl.json` |
| In the app: carousel groups, images, Dutch names | `packages/app/src/bestiarium.ts` |

### 10.1 In the app (14 December 2026)

Every species is a monster in the carousel under the key `b-<id>` (so `b-troll` next to the original `trol`), with `bestiarium: <id>` so the loot lists (docs/loot.md) know what it drops. The carousel has tabs: **Heldenbord** (the original monsters), **Dieren**, **Volken**, **Beesten**, **Ondoden**, **Feeën**, **Geesten en bouwsels**, **Hemel en hel**; within a tab the cards are sorted by level and scroll sideways in one row.

Images: if `img/wezen/<id>.webp` exists it is used; otherwise one of the shared silhouettes (warrior, witch, owl, troll) with a tint per nature (gold celestial, blood fiend, shadow undead, fire, ice, stone, poison, forest) and a size per `size`.

## 11. Prior art (researched 13 December 2026)

| Site | What it is | Stats | What we take from it |
| --- | --- | --- | --- |
| **Monstro.cc** | OSR bestiary: ~1,290 monsters, ~1,600 stat blocks from 8 sourcebooks, 17 creature types, 18 biomes | each system's raw block side by side (AC, Hit Dice, THAC0, saves); **no normalisation** | one shared taxonomy (type + biome) across all sources; a JSON endpoint per page (`index.json`); licence line per record (CC BY-SA, OGL) |
| **ZapGM** | ~1,760 statblocks: D&D 5e (SRD 5.2.1, CC BY 4.0) and Pathfinder 2e, systems kept apart | native fields per system: size, type, CR or level, AC, HP, speed, STR–CHA | a single threat number (our `level`) and size/type filters |
| **SuperheroDB** | characters from many fictional universes | six stats on **0–100** (Intelligence, Strength, Speed, Durability, Power, Combat) plus *Tier* and *Class* for order of magnitude; a long flat list of named powers | closest to our idea. Its 0–100 saturates (top heroes all sit at 100), which is why it needs Tier/Class on top. Our TES scale lets creatures go past 100 and adds `level`, so one scale covers rat to dragon. Its power list is our trait library, but without slots or exclusions, so it cannot drive hybrids |
| **5e.tools** | monster browser with filters on size, type, traits, intelligence, challenge rating | (not readable from here: the site refuses automated access) | the filter set is a good model for the carousel |

**What none of them do:** merge across sources. Each keeps one system, or puts systems side by side. Merging into one archetype with one profile (§7) is what is new here.

**Rules we take from this:**
- Our numbers and descriptions stay **our own**. We do not import stat blocks from these sites, not even CC-licensed ones: then the catalogue has no licence strings to carry around.
- Each species keeps `sources` (provenance only, no content).
- Later, if useful: a read-only JSON export per species and per family, as Monstro does.

## 12. Images

Every species gets one **base image**: a full-body creature in one shared art style. Hybrids and table monsters reuse a parent's image with a variant (tint, size, mirror), as CLAUDE.md §6 and `docs/graphics.md` require. So the bestiary needs about one image per species, not one per monster.

- `imagePrompt(species)` in `bestiary.ts` builds the prompt from the data: name, size, description, body traits, plus `ART_STYLE` (ink and muted watercolour on aged parchment, plain background, family-friendly).
- `node packages/engine/scripts/prompts.ts` writes all prompts to `docs/bestiary-prompts.md`, each with its target file `packages/app/src/beeld/img/wezen/<id>.webp`.
- **Perchance** (`perchance.org/ai-text-to-image-generator`): free, no sign-up, four images per click, with art-style and shape menus. It has no official API. The "text-to-image-plugin" behind it can be used in a Perchance generator of your own, so a "Heldenbord bestiary" page could hold all prompts with one generate button each. **Tested 13 December 2026: Claude cannot drive it.** From Claude's built-in browser the generator runs an anti-bot check ("Anti-bot verification failed"), and the images do not come. Claude does not get around such checks. So Perchance is a route for the user, by hand, with the prompt list.
- Workflow (by hand): copy a prompt from `docs/bestiary-prompts.md`, set an art style that fits ink and watercolour (not "Painted Anime"), pick the best of four and save it. Claude can then shrink it to 512 px WebP and put it in `img/wezen/<id>.webp`.
- Check the generator's terms of use before the images go into a release build.

## 13. Next steps (to discuss)

- Grow the catalogue in batches per domain (sea creatures, science-fiction aliens, LEGO and toy worlds, more undead and fey), each batch with its merge notes.
- Let "Looks like…" (photo monsters) choose from the bestiary, with search by name and alias.
- A hybrid screen for the son: two species cards, a slider for the weight, tap traits on or off.
- Replace the filler formulas once the real rules (engine.md §3.2) are decided.
