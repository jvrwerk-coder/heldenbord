# The Universal Armory

*Design document — agreed 14 December 2026 (§12); first version built in `packages/engine/src/armory.ts`.*

Companion to `docs/bestiary.md`. Same principles, same shape: an English, ruleset-neutral catalogue, plus an adapter that turns its records into Heldenbord items.

## 1. Goal

One universal equipment framework in which every weapon and every piece of armour, from any fictional world, can be:

- **taken apart** into standardised, independent properties;
- **classified** on those properties, whatever world it comes from;
- **recombined and generated**: any type × any compatible material × any quality × any enchantment × any rarity gives a valid new item;
- **grouped into sets**, with set bonuses;
- **named** by one consistent naming system (standard, enchanted, legendary).

A longsword is a longsword, whether it hangs in a Tolkien armoury, a Skyrim forge or a D&D treasure hoard. The worlds only differ in which materials and enchantments they favour, and those are entries in the same catalogue.

**Ruleset-neutral.** The armory does not know Heldenbord's rules. Its numbers are on a fine-grained universal scale (§4). An adapter (§10) maps them onto Heldenbord's small numbers; another game can bring its own adapter.

## 2. Content policy

Same rules as the bestiary (CLAUDE.md §1):

- **Archetypes only.** Weapon and armour types are generic historical or descriptive names (Longsword, Glaive, Brigandine). Materials and enchantments too: *Mithril*, *Adamantium* and *Dragonbone* are folklore or widely shared genre terms; anything trademarked is merged into a generic archetype (*Starmetal*, *Bloodsteel*), never copied.
- **Legendary names are our own**, or come from myth and legend in the public domain. *Excalibur* (Arthurian legend) may appear; *Frostmourne* (a Warcraft item) may not. A legendary item can be *inspired* by a famous one, under its own name.
- **Numbers and descriptions are our own synthesis.** Nothing copied from a source.
- **Family-friendly, no religious symbols or terms** (no *Holy*, *Blessed*, *Unholy*, *Crusader*): use *Radiant*, *Sun*, *Shadow*, *Warden* instead.

## 3. The six axes

Every item is one record built from six independent axes. Each axis is a separate catalogue table; an item only *refers* to entries.

```
item = Type × Material × Quality × Enchantment(s) × Rarity        (+ Class, which follows from Type)
```

| Axis | Weapons | Armour | What it contributes |
| --- | --- | --- | --- |
| **Type** | Sword, Axe, Mace, Spear, Bow, Dagger… | Helmet, Breastplate, Gauntlets, Greaves, Shield… | shape, base damage or base protection, reach, speed, slot, size |
| **Material** | Iron, Steel, Mithril, Adamantium, Dragonbone… | Leather, Iron, Steel, Mithril, Dragonbone… | multiplier on damage/protection, weight, durability, magic affinity |
| **Quality** | Crude → Masterwork | Crude → Masterwork | small multiplier on everything, durability, value |
| **Enchantment** | Fire, Frost, Lightning, Poison, Soul Drain… | Fire Resistance, Magic Resistance, Regeneration, Invisibility… | effects, each with a power |
| **Rarity** | Common → Artifact | Common → Artifact | how many enchantments and how much power an item may carry |
| **Class** | One-handed, Two-handed, Dual-wield, Ranged | Clothing, Light, Medium, Heavy, Natural | how it is used or worn; mostly fixed by Type |

### 3.1 Type

A type is a *shape*, not a material: "Longsword" exists once; "Steel Longsword" and "Dragonbone Longsword" are items. Types are grouped in families so that a generator or an enchantment can address a whole family ("any blade").

**Weapon families** (first seed, about 40 types):

| Family | Types |
| --- | --- |
| Blade | Dagger, Shortsword, Longsword, Greatsword, Sabre, Scimitar, Rapier, Katana-style curved sword (*Curved Longsword*) |
| Axe | Hatchet, Battleaxe, Greataxe |
| Blunt | Club, Mace, Flail, Warhammer, Maul, Staff |
| Polearm | Spear, Pike, Glaive, Halberd, Trident |
| Ranged | Shortbow, Longbow, Crossbow, Sling |
| Thrown | Throwing knife, Javelin, Throwing axe |
| Arcane | Wand, Rod, Orb, Tome (focus items: carry enchantments, little damage; not the spellbooks that teach a spell, see `docs/loot.md` §7) |
| Natural | Claw, Fang, Horn, Tail, Fist (for creatures and unarmed fighting; links to the bestiary) |

**Armour families**, by body slot (first seed, about 20 types):

| Slot | Types |
| --- | --- |
| Head | Hood, Cap, Helmet, Greathelm, Circlet |
| Torso | Robe, Tunic, Jerkin, Brigandine, Chainmail, Breastplate, Full plate |
| Hands | Gloves, Gauntlets, Bracers |
| Legs | Leggings, Greaves |
| Feet | Shoes, Boots, Sabatons |
| Shield | Buckler, Round shield, Kite shield, Tower shield |
| Cloak | Cloak, Mantle |
| Jewellery | Ring, Amulet (no protection; carriers for enchantments) |
| Natural | Hide, Scales, Shell, Bark, Stone skin (creatures; links to the bestiary) |

### 3.2 Material

A material has **categories** (metal, wood, hide, cloth, bone, crystal, exotic) and a few numbers. Types say which categories they accept: a longsword accepts metal, bone and crystal; a bow accepts wood, bone and exotic; a robe accepts cloth and exotic. That single rule keeps "Leather Longsword" and "Iron Robe" out of the generator, while every sensible combination stays possible.

| Material | Category | Power | Weight | Durability | Magic affinity | Tier |
| --- | --- | --- | --- | --- | --- | --- |
| Cloth | cloth | 0.5 | 0.3 | 0.5 | 1.2 | 1 |
| Leather | hide | 0.8 | 0.5 | 0.8 | 1.0 | 1 |
| Wood | wood | 0.7 | 0.6 | 0.7 | 1.1 | 1 |
| Bronze | metal | 0.9 | 1.1 | 0.9 | 1.0 | 1 |
| Iron | metal | 1.0 | 1.0 | 1.0 | 0.9 | 1 |
| Steel | metal | 1.2 | 1.0 | 1.3 | 0.9 | 2 |
| Silver | metal | 1.0 | 1.1 | 0.9 | 1.4 | 2 |
| Bone | bone | 0.9 | 0.7 | 0.8 | 1.2 | 2 |
| Elvenwood | wood | 1.1 | 0.5 | 1.2 | 1.5 | 3 |
| Mithril | metal | 1.5 | 0.4 | 1.8 | 1.5 | 4 |
| Obsidian | crystal | 1.4 | 1.0 | 0.6 | 1.3 | 3 |
| Adamantium | metal | 1.9 | 1.4 | 3.0 | 0.6 | 5 |
| Dragonbone | bone | 1.8 | 0.9 | 2.2 | 1.6 | 5 |
| Dragonscale | hide | 1.8 | 0.6 | 2.2 | 1.6 | 5 |
| Starmetal | exotic | 2.0 | 0.8 | 2.5 | 2.0 | 6 |

*Power* multiplies the type's base damage or protection. *Magic affinity* multiplies how much enchantment power fits (§3.5). Some materials carry a **built-in property** that is not an enchantment: Silver is extra effective against *undead* and *shapeshifter* traits from the bestiary; Elvenwood is silent; Adamantium ignores part of the target's armour.

### 3.3 Quality

Six steps, independent of material: a crude mithril dagger and a masterwork iron dagger are both valid.

| Quality | Multiplier | Durability | Value |
| --- | --- | --- | --- |
| Crude | 0.8 | 0.6 | ×0.5 |
| Common | 1.0 | 1.0 | ×1 |
| Fine | 1.1 | 1.2 | ×2 |
| Superior | 1.2 | 1.4 | ×4 |
| Exquisite | 1.3 | 1.7 | ×8 |
| Masterwork | 1.4 | 2.0 | ×15 |

### 3.4 Class

Class follows from type (a greatsword is always two-handed, a longbow always ranged), so it is stored on the type, not chosen per item. A type may list **several** classes where reality does: a longsword is *One-handed* or *Two-handed* (hand-and-a-half), a dagger is *One-handed* and *Dual-wield*, a spear is *Two-handed* and *Thrown*.

- **Weapon classes:** One-handed, Two-handed, Dual-wield, Ranged, Thrown, Focus (arcane), Natural.
- **Armour classes:** Clothing, Light, Medium, Heavy, Shield, Jewellery, Natural. The armour class follows from type *and* material: leather boots are Light, steel sabatons are Heavy. Rule: class = the heavier of the type's minimum class and the material's class.

### 3.5 Enchantment

An enchantment is an **effect with a power level** (1–5) and a target: *weapon* (on hit), *armour* (while worn), or *both*. Like materials they have categories (element, body, mind, soul, utility) so that sets and naming can refer to them.

| Enchantment | On | Category | Effect (universal) |
| --- | --- | --- | --- |
| Fire | weapon | element | extra fire damage; may set burning |
| Frost | weapon | element | extra frost damage; may slow or freeze |
| Lightning | weapon | element | extra shock damage; may chain |
| Poison | weapon | body | damage over time |
| Soul Drain | weapon | soul | heals the wielder for part of the damage |
| Sharpness | weapon | utility | more base damage |
| Swiftness | both | utility | faster attacks / more speed |
| Fire Resistance | armour | element | less fire damage |
| Frost Resistance | armour | element | less frost damage |
| Magic Resistance | armour | mind | less damage from spells; resists effects |
| Regeneration | armour | body | heals a little each round |
| Invisibility | armour | utility | harder to hit, can hide |
| Fortitude | armour | body | more health |
| Warding | armour | utility | more protection |
| Clarity | both | mind | more magicka / mana |

**Power budget.** An item can carry enchantments up to a budget: `budget = rarity budget × material magic affinity`. Each enchantment costs its power level. That one rule is what makes rarity, material and enchantment *independent but consistent*: a Common iron sword fits one weak enchantment at most; an Artifact of starmetal fits several strong ones.

### 3.6 Rarity

| Rarity | Enchantments | Power budget | Name | Drop weight |
| --- | --- | --- | --- | --- |
| Common | 0 | 0 | standard | 60 |
| Uncommon | 1 | 2 | enchanted | 25 |
| Rare | 1–2 | 4 | enchanted | 10 |
| Epic | 2–3 | 7 | enchanted | 4 |
| Legendary | 3–4 | 10 | unique proper name | 0.9 |
| Artifact | any | 15 | unique proper name, one in the world | 0.1 |

Rarity is a property you can **choose** (for hand-made items) or **roll** (for generated loot); in both cases the budget limits the enchantments. Legendary and Artifact items are always hand-made catalogue entries, never generated (§6).

## 4. Universal numbers

Like the bestiary, the scale follows The Elder Scrolls ranges so that the two catalogues fit together (a goblin with 40 health, a steel longsword doing 10 damage):

- **Weapons:** damage (1–60), reach (0–4 m, ranged: range in m), speed (0.5–1.5 swings per base time), weight (kg), durability, value (gold).
- **Armour:** armour rating (0–30 per piece; a full heavy set ≈ 80–100), weight, durability, value.
- **Derived:** `damage = type base × material power × quality multiplier`, likewise for armour rating, weight, durability and value. Enchantments add their own effects on top.

All formulas are **placeholders** for later tuning, like the bestiary's adapter formulas.

## 5. Item record

```json
{
  "id": "steel-longsword-fine",
  "kind": "weapon",
  "type": "longsword",
  "material": "steel",
  "quality": "fine",
  "enchantments": [],
  "rarity": "common",
  "name": null
}
```

Everything else (class, damage, weight, name, value) is **derived** from the referenced entries. An item stores only its six choices, so improving a material's numbers improves every item made of it. A legendary item adds a fixed `name`, a short legend text, and may override derived values (`"override": { "damage": 30 }`): its name is its identity, independent of its properties (§7.3).

## 6. Generator

`generate({ kind, rarity?, family?, minTier?, maxTier?, seed })`:

1. pick a type (optionally within a family or slot);
2. pick a material the type accepts, weighted towards the requested tier;
3. roll quality (bell curve around Common/Fine);
4. roll rarity (table §3.6) unless given; Legendary and Artifact are drawn from the hand-made list, never generated;
5. fill the power budget with enchantments that fit the target (weapon/armour), each at most once;
6. derive numbers and name.

Seeded (same `rng` as the engine), so the same seed gives the same item: useful for loot tables and tests.

## 7. Naming

### 7.1 Standard

`[Quality] Material Type`, quality left out when Common: *Steel Longsword*, *Iron Helmet*, *Fine Elvenwood Longbow*, *Crude Bronze Mace*.

### 7.2 Enchanted

Named after the **strongest** enchantment, by combining an enchantment root with a suffix that depends on the item family:

| Enchantment | Root | Blade | Blunt / axe | Ranged | Armour / shield |
| --- | --- | --- | --- | --- | --- |
| Fire | Flame / Ember | Flamebrand | Emberfall | Flamestring | Emberguard |
| Frost | Frost / Rime | Frostbite | Rimecrusher | Frostwing | Frostward |
| Lightning | Storm / Thunder | Stormedge | Thunderstrike | Stormcaller | Stormshell |
| Poison | Venom | Venomfang | Venombreak | Venomsting | Venomcloak |
| Soul Drain | Soul | Soulreaver | Soulcrusher | Soulseeker | Soulward |
| Regeneration | Life | — | — | — | Lifebinder |

Suffix lists per family (*-brand, -edge, -fang* for blades; *-guard, -ward, -shell* for armour…) let the generator vary the name with the seed. The full name keeps the descriptive part in second place: **Flamebrand** — *Steel Longsword of Fire*. A second enchantment adds an "of" phrase: *Flamebrand, Steel Longsword of Fire and Swiftness*.

### 7.3 Legendary

A unique proper name, always (*Excalibur*, or own names such as *Sunwake*, *Greywater*, *The Ninth Ember*). The name is the identity: the record keeps it even if its material, quality or enchantments are later changed. A legendary record has a short legend line and, optionally, a fixed wielder or a set it belongs to.

### 7.4 Dutch

The catalogue is English (like the bestiary); Heldenbord's interface is Dutch (CLAUDE.md §2). A `names-nl.json` gives the Dutch word for every type, material, quality, enchantment root and suffix, so that the same rules produce *Stalen langzwaard*, *Vlammenkling*, *Ijswacht*. Legendary items get their Dutch name by hand.

## 8. Armour sets

A **set** is a named group of pieces plus bonuses at 2, 3, 4… pieces worn.

```json
{
  "id": "emberguard-set",
  "name": "Emberguard",
  "pieces": [
    { "slot": "head", "match": { "enchantment": "fire-resistance" } },
    { "slot": "torso", "match": { "enchantment": "fire-resistance" } },
    { "slot": "hands", "match": { "enchantment": "fire-resistance" } }
  ],
  "bonuses": { "2": ["fire-resistance:+1"], "3": ["immune:burning", "aura:fire:1"] }
}
```

Two kinds of set, the same record:

- **Fixed sets:** each piece is one specific (usually legendary) item: *the Sunwake Regalia*.
- **Pattern sets:** a piece matches on properties (material, enchantment, family). *Full Dragonscale* = any dragonscale head, torso, hands, legs and feet. Every generated dragonscale piece then counts towards it. That makes sets work with the generator instead of beside it.

A **weapon** may also belong to a set (*sword + shield of the same set*).

## 9. Natural weapons and armour

Claws, fangs, hide and scales use the same types and materials (Natural family, Natural class). The bestiary can then describe a dragon's bite as *Dragonbone Fang, Masterwork, Fire* and its hide as *Dragonscale Hide, Heavy*, and a dragon-scale armour made from it is the same material: one vocabulary for creatures and gear.

## 10. Adapter: Heldenbord item

`toHeldenbord(item)` makes a `voorwerpen` record for `standaard.json`. Placeholder formulas, chosen so the current items come out about right (sword 2 damage, dagger 1, battleaxe 3, bow 1 at range 4, leather +1 defence):

| Heldenbord | From |
| --- | --- |
| `naam` | Dutch name (§7.4) |
| `schade` (1–8) | `round(damage / 5)`, min 1 |
| `snelheid` (−2…+2) | from type speed: fast types +1/+2, heavy −1/−2 |
| `bereik` | ranged and thrown types: their range class |
| `slot` | weapon → `wapen`; shield → `hand`; torso → `lichaam`; jewellery → `sieraad`; other armour slots: **open question, see §12** |
| `fx` | armour rating → an effect `+N verdediging` (`round(rating / 6)`); each enchantment → the matching Heldenbord effect (fire → `brand`, frost → `bevriezen`-chance, regeneration → heal per round…) |
| `vorm` | from type size: dagger 1×2, longsword 1×3, greatsword 1×4, battleaxe 2×3, helmet 2×2, breastplate 2×3, ring 1×1 |
| `beeld` | the type's icon, **tinted by material** (§11) |
| `prijs` | `round(value / 10)` |
| `tekst` | short Dutch rule text, as now ("2 schade, naast je") |

## 11. Images

Fits the image layer exactly (CLAUDE.md §6: few images, many variants). One drawing per **type** (≈60) is enough; the material becomes a **tint** (iron → `ijzer`, mithril → `lucht`, dragonbone → `steen`, starmetal → `goud`…; the ten existing tints are enough to start, new ones are one line in `tinten.ts`), the strongest enchantment a **sign** on top (`teken: icoon/vuur`), rarity a **frame colour** on the card, and quality maybe a few scratches or a gleam. A Frost Mithril Longsword is then the longsword drawing, tinted light blue-white with a frost sign, without a single new image.

## 12. Decisions (14 December 2026)

1. **Six equipment slots in Heldenbord** (option c): `wapen`, `hand` (other hand), `hoofd`, `lichaam`, `voeten`, `sieraad`. The adapter folds the finer armory slots onto them: head → `hoofd`; torso, hands and cloak → `lichaam`; legs and feet → `voeten`; shield → `hand`; ring and amulet → `sieraad`. The armory itself keeps its fine slots, so sets still count pieces per fine slot.
2. **Common items may carry one small enchantment** (power 1). They keep their standard name with an "of" phrase: *Iron Dagger of Fire*. Uncommon and up get an enchanted name (§7.2).
3. **Where it lives:** in the project, next to the bestiary: `packages/engine/content/armory/*.json` and `packages/engine/src/armory.ts`, with tests in `packages/engine/test/armory.test.ts`.
4. **Invulscherm:** not now.

**Honest limits of the adapter.** Heldenbord's rules know stats (defence, health, mana, speed, damage reduction) but not damage types or on-hit effects. Enchantments that only change stats (Sharpness, Warding, Fortitude, Clarity, Swiftness, Magic Resistance as damage reduction) work at the table at once. Elemental and on-hit enchantments (Fire, Frost, Lightning, Poison, Soul Drain, elemental resistances, Regeneration, Invisibility) are named on the card but do nothing in Heldenbord yet: the adapter lists them under `notYet`. Making them count is a rules decision for later, not something the adapter decides.

## 13. Next steps

1. Agree on this document (and §12).
2. Build the catalogue tables and `armory.ts` (derive, name, generate) with tests; seed ≈40 weapon types, ≈20 armour types, 15 materials, 15 enchantments, 6 qualities, 6 rarities, a handful of legendary items and 3 sets.
3. Adapter to Heldenbord and a loot hook: a defeated monster can drop a generated item of a rarity that fits its level.
4. Later: invulscherm, and the bestiary's natural weapons expressed in armory terms.
