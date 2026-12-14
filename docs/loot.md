# The Universal Loot Library

*Design document — 14 December 2026. First version built in `packages/engine/src/loot.ts`.*

Third catalogue next to `docs/bestiary.md` (who you fight) and `docs/armory.md` (what you wield and wear). The loot library holds **everything else a fight can leave behind**, and the **leveled lists** that decide what drops. Same principles: English, ruleset-neutral, modular, our own content, and an adapter to Heldenbord items.

## 1. Goal

- **One library** for consumables, valuables, crafting materials, monster parts, keys and curiosities, from any fictional world.
- **Modular, like the armory:** most loot is a *base* × a *grade* (Minor Potion of Healing, Flawless Ruby, Mithril Ingot), so a few tables make hundreds of items.
- **Loot follows from the monster.** Its traits give parts (claws → Troll Claw), its domain gives essences (undead → Grave Dust); tool-users carry coins, potions and gear, casters scrolls and spellbooks, hoarders gems.
- **Distributed by leveled lists** (§6), Morrowind-style, on the group level.

## 2. Content policy

As for the bestiary and armory: archetypes only, our own names and numbers, family-friendly, no religious terms (*Starlight Mote*, not *holy water*).

## 3. Categories

| Category | Kinds | Modular as |
| --- | --- | --- |
| **Consumable** | potion, scroll, bomb, food | effect × grade |
| **Valuable** | gem, trinket, trade good | gem × cut; trinkets and goods as a list |
| **Material** | ore/ingot, wood, leather, cloth, herb | armory material × form (raw, refined); herbs as a list |
| **Monster part** | claw, fang, scale, hide, feather, horn, venom gland, silk… | part × species (from bestiary traits) |
| **Essence** | grave dust, ectoplasm, element essence, fey dust… | from bestiary domain or elemental traits |
| **Key & lore** | key, map, letter, journal | list |
| **Curiosity** | odd harmless things (a bent spoon, a jar of buttons) | list |

## 4. Grades

One grade ladder for everything that scales:

| Grade | Potions & scrolls | Gem cut | Value × | Level |
| --- | --- | --- | --- | --- |
| 0 | Minor | Rough | 1 | 1+ |
| 1 | (plain) | Cut | 2 | 6+ |
| 2 | Greater | Polished | 4 | 12+ |
| 3 | Superior | Flawless | 8 | 20+ |
| 4 | Supreme | Perfect | 16 | 30+ |

The level column is the monster level (bestiary scale) from which that grade can drop.

## 5. Loot item record

A loot item stores only its choices, like an armory item:

```json
{ "base": "potion-healing", "grade": 0 }
{ "base": "gem-ruby", "grade": 3 }
{ "base": "part-claw", "species": "troll" }
{ "base": "ore", "material": "mithril" }
```

Name, value, weight, size and effect are derived from the base, grade, material or species.

## 6. Distribution: leveled lists (decided 14 December 2026)

Loot is distributed the way Morrowind does it: with **leveled lists**. The weighted loot tables of the first version are gone; there is one system.

A leveled list is a list of **lines**. Each line has a **level** and points to one thing: a fixed item, gold, another list, an armory or loot recipe, a spellbook, or "parts of this creature". Resolving a list at a level:

1. **Chance none** (`kansNiets`, 0–100): first roll; on a hit the list gives nothing.
2. Keep the lines whose level is **at most the level**. None left: nothing.
3. **Calculate from all levels** (`alleNiveaus`): on, pick uniformly from all those lines; off, pick only among the lines with the **highest** level that is left. So with it off, an iron sword gives way to a steel one as the group grows; with it on, old gear keeps turning up as well.
4. A line pointing to another list resolves that list at the same level (lists nest, as in Morrowind).
5. **For each in count** (`elk`): a creature line can ask for a list *n* times; with `elk` on, each of the *n* is a fresh pick, otherwise one pick is repeated *n* times.

A `gewicht` on a line repeats it (Morrowind does that by listing an item twice).

**Level** is the **group level** (the average hero level), the Heldenbord counterpart of Morrowind's player level. A goblin killed by a level-8 group drops better gear than the same goblin at level 1.

**Concrete items, like Morrowind.** Lines never generate an item at the moment of the drop. The game's content is built once at load: the loot library (every base at every grade, every material form, every monster part of every species, every essence), the spellbooks, and fixed pools of armory items (all common type × material combinations, plus seeded sets of enchanted items per rarity). Lists point at those. Saved games stay valid because every item exists in the content.

**Item level** for armory pools: material tier → 1, 3, 6, 10, 14, 18; quality adds 0 (common), +1 fine, +3 superior, +5 exquisite, +7 masterwork, −0 crude; rarity adds +2 uncommon, +5 rare, +9 epic. Legendary items sit in their own list from level 15.

**Creatures** carry list lines in their reward (`beloning.lijsten`): `{ "lijst": "l_buit_magier", "aantal": 1, "soort": "troll" }`. `soort` is the bestiary species, for parts. The fixed reward (XP, gold, items) stays; lists come on top. For a bestiary species `creatureLists(species)` picks the generic lists that fit what it is (tool-user → warrior or caster lists, hoarder → treasure, beast → parts).

### 6.4 When lists are drawn, and other sources

- **End of the fight.** A defeated monster gives its XP at once, but its loot goes into the loot pot (`GameState.buitPot`, one `BuitBron` per monster). `eindeGevecht` empties the pot: `verdeelBuit` calls `geefBuit` per source, which draws the lists at the group level, adds the gold and hands out the items (emptiest rucksack first, otherwise on the ground in the camp). The camp shows the result. A lost fight still pays out what was already defeated.
- **One entry point for every source.** `geefBuit(s, c, {van, goud?, voorwerpen?, lijsten?})` works in and out of a fight, so the same lists serve:
  - **rewards** (a quest, the game master's gift): a `BuitBron` with fixed gold and some list calls;
  - **chests**: `l_kist_klein`, `l_kist_groot`;
  - **merchants** (later): the stock is a draw, not a gift. Use the pure `trekAanroep(r, c, call, level)` with `elk` lists (for instance `l_winkel_smid`, `l_winkel_alchemist`), drawn again per visit; the shop screen then sells from that stock. Not built yet.

## 7. Spellbooks (decided 14 December 2026)

As in Might and Magic VII: a spellbook teaches one spell. Reading it:

- only a hero of the right class (`magie`) can;
- the hero needs the book's level (circle) — "Nog te moeilijk: vanaf niveau 3";
- a spell you already know: the book stays, with a message;
- success: the spell joins the hero's actions, the book is used up. No action cost, like drinking.

A talent that only grants a spell the hero already knows is no longer offered. Books exist for every spell in the content; their level is in `buitlijsten.json` (`boeken`).

## 8. Adapter: Heldenbord item

`lootToHeldenbord(item)` gives a `voorwerpen` record, plus an effect when needed.

| Loot | In Heldenbord |
| --- | --- |
| Healing / magicka potion | drink: `+2 / +4 / +8 / +12 / +16` life or mana; goes in the belt (minor healing = today's *Kleine helende drank*) |
| Antidote | drink: removes poisoned |
| Strength, speed, toughness potion | drink: an effect for a few rounds |
| Fire flask, frost bomb, poison dart | throw (costs your action): damage, frozen, poisoned |
| Healing, fire, frost, warding scroll | use: heal, damage, freeze, protect |
| Food | eat: +1 life |
| Valuables, materials, parts, essences, curiosities | worth gold; no use at the table yet |
| Keys, maps, letters | story items: the players decide what they open |
| Resistance potions, invisibility, light, escape, smoke | listed as *nog zonder regel*, like armory enchantments |

## 9. Where it lives

| What | Where |
| --- | --- |
| Bases (all loot kinds), grades, parts, essences | `packages/engine/content/loot/*.json` |
| Leveled lists, spellbook levels (Heldenbord) | `packages/engine/content/buitlijsten.json` |
| Lists, content builder, reading books | `packages/engine/src/buitlijsten.ts`, `leesBoek` in `src/spel.ts` |
| Code (naming, deriving, adapter) | `packages/engine/src/loot.ts` |
| Tests | `packages/engine/test/loot.test.ts` |
