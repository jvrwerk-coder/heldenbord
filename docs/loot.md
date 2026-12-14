# The Universal Loot Library

*Design document — 14 December 2026. First version built in `packages/engine/src/loot.ts`.*

Third catalogue next to `docs/bestiary.md` (who you fight) and `docs/armory.md` (what you wield and wear). The loot library holds **everything else a fight can leave behind**, and the **loot tables** that decide what drops. Same principles: English, ruleset-neutral, modular, our own content, and an adapter to Heldenbord items.

## 1. Goal

- **One library** for consumables, valuables, crafting materials, monster parts, keys and curiosities, from any fictional world.
- **Modular, like the armory:** most loot is a *base* × a *grade* (Minor Potion of Healing, Flawless Ruby, Mithril Ingot), so a few tables make hundreds of items.
- **Loot follows from the monster.** A loot table for every bestiary species is *derived* from what the species is: its traits give parts (claws → Troll Claw), its domain gives essences (undead → Grave Dust), tool-users carry coins, potions and armory gear, hoarders sit on gems, and the level sets amounts and rarity. A hand-made table can replace or extend the derived one, but no monster needs one.
- **One roll, one result:** `rollLoot` returns gold plus a list of loot items and armory items, seeded and reproducible.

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

## 6. Loot tables

A table is a list of **entries**; a roll draws from them.

```json
{
  "rolls": [1, 3],
  "gold": [5, 20],
  "entries": [
    { "weight": 40, "nothing": true },
    { "weight": 20, "pick": { "kind": "potion" } },
    { "weight": 10, "pick": { "category": "valuable" } },
    { "weight": 5, "armory": { "kind": "weapon" } },
    { "weight": 15, "item": { "base": "key-iron" } }
  ],
  "always": [{ "parts": 1 }]
}
```

- `item`: one exact loot item; `pick`: any base matching a filter, at a grade the level allows; `armory`: a generated armory item, rarity weighted by level; `parts` / `essence`: from the species; `table`: another table.
- `always` entries drop every time (with an optional `chance`); `rolls` entries are drawn from the weighted list.
- **Derived tables** (§1): `tableFor(species)` builds one from traits, domain, mind, society and level. Hand-made tables in `tables.json` keyed by species id replace it, or extend it with `"extends": "derived"`.

## 7. Level scaling

- **Gold** for tool-users: `level × [1, 4]`, hoarders × 5.
- **Grade:** highest grade allowed by level (§4); a roll picks that grade or one below.
- **Armory rarity:** common at level 1, shifting towards rare and epic from level 10 and 20. Legendary and artifact items never drop from a generated table; a hand-made table may name one.

## 8. Adapter: Heldenbord item

`lootToHeldenbord(item)` gives a `voorwerpen` record, plus an effect when needed.

| Loot | In Heldenbord |
| --- | --- |
| Healing / magicka potion | drink: `+2 / +4 / +8 / +12 / +16` life or mana; goes in the belt (minor healing = today's *Kleine helende drank*) |
| Antidote | drink: removes poisoned |
| Strength, speed potion | drink: an effect for a few rounds |
| Fire flask, frost bomb, poison dart | throw (costs your action): damage, frozen, poisoned |
| Healing scroll, fire scroll | use: heal or damage |
| Food | eat: +1 life |
| Valuables, materials, parts, essences, curiosities | worth gold; no use at the table yet |
| Keys, maps, letters | story items: the players decide what they open |
| Resistance potions, invisibility, smoke | listed as *nog zonder regel*, like armory enchantments |

**Not wired into the game.** Today a Heldenbord monster drops its fixed `beloning`. Replacing that with rolled loot is a rules decision; the library is ready for it (`rollLoot` + adapter) but does not change the game by itself.

## 9. Where it lives

| What | Where |
| --- | --- |
| Bases (all loot kinds), grades, parts, essences, tables, Dutch names | `packages/engine/content/loot/*.json` |
| Code (naming, deriving, tables, rolling, adapter) | `packages/engine/src/loot.ts` |
| Tests | `packages/engine/test/loot.test.ts` |
