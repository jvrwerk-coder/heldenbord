import { describe, expect, it } from "vitest";
import {
  standardArmory as A, validateArmory, validateItem, deriveItem, nameItem, generateItem, setBonuses, itemToHeldenbord,
  addToContent, budgetOf, armourClassOf, type Item,
} from "../src/armory.ts";
import { standaardContent } from "../src/content.ts";
import { draag, nieuwSpel } from "../src/spel.ts";
import { legIn } from "../src/rugzak.ts";
import { waarde } from "../src/waarden.ts";

const item = (type: string, material: string, extra: Partial<Item> = {}): Item => ({
  kind: A.types[type]!.kind, type, material, quality: "common", enchantments: [], rarity: "common", ...extra,
});

describe("Universal Armory: catalogue", () => {
  it("the catalogue is consistent: references, Dutch names, legendary items and sets", () => {
    expect(validateArmory()).toEqual([]);
    expect(Object.keys(A.types).length).toBeGreaterThanOrEqual(60);
  });

  it("materials must fit the type; enchantments must fit weapon or armour", () => {
    expect(validateItem(item("longsword", "steel"))).toEqual([]);
    expect(validateItem(item("longsword", "leather")).join()).toMatch(/cannot be made of Leather/);
    expect(validateItem(item("robe", "iron")).join()).toMatch(/cannot be made of Iron/);
    expect(validateItem(item("helmet", "iron", { rarity: "rare", enchantments: [{ id: "fire", power: 1 }] })).join()).toMatch(/does not go on a armour/);
  });

  it("the budget is rarity × material affinity: starmetal fits more than iron", () => {
    expect(budgetOf({ rarity: "rare", material: "iron" })).toBe(4);
    expect(budgetOf({ rarity: "rare", material: "starmetal" })).toBe(8);
    expect(validateItem(item("longsword", "iron", { rarity: "rare", enchantments: [{ id: "fire", power: 5 }] })).join()).toMatch(/budget is 4/);
  });

  it("common items may carry one small enchantment (decided 14 December 2026)", () => {
    expect(validateItem(item("dagger", "iron", { enchantments: [{ id: "fire", power: 1 }] }))).toEqual([]);
    expect(validateItem(item("dagger", "iron", { enchantments: [{ id: "fire", power: 1 }, { id: "frost", power: 1 }] }))).not.toEqual([]);
  });
});

describe("Universal Armory: derived numbers", () => {
  it("material and quality multiply; class follows type and material", () => {
    const iron = deriveItem(item("longsword", "iron"));
    const steel = deriveItem(item("longsword", "steel", { quality: "masterwork" }));
    expect(iron.damage).toBe(9);
    expect(steel.damage).toBeCloseTo(9 * 1.2 * 1.4, 1);
    expect(iron.classes).toEqual(["one-handed", "two-handed"]);
    expect(deriveItem(item("boots", "leather")).classes).toEqual(["light"]);
    expect(deriveItem(item("sabatons", "steel")).classes).toEqual(["heavy"]);
    expect(armourClassOf(A.types["chainmail"] as never, A.materials["mithril"]!)).toBe("medium");
    expect(deriveItem(item("ring", "silver")).classes).toEqual(["jewellery"]);
  });
});

describe("Universal Armory: naming", () => {
  it("standard: quality material type", () => {
    expect(nameItem(item("longsword", "steel")).en).toBe("Steel Longsword");
    expect(nameItem(item("longsword", "steel")).nl).toBe("Stalen langzwaard");
    expect(nameItem(item("helmet", "iron", { quality: "fine" })).nl).toBe("Fijne ijzeren helm");
    expect(nameItem(item("longsword", "steel", { quality: "fine" })).nl).toBe("Fijn stalen langzwaard");
  });

  it("a common item with a small enchantment keeps its name with an 'of' phrase", () => {
    const n = nameItem(item("dagger", "iron", { enchantments: [{ id: "fire", power: 1 }] }));
    expect(n).toMatchObject({ en: "Iron Dagger of Fire", nl: "IJzeren dolk van vuur", tier: "standard" });
  });

  it("enchanted: root of the strongest enchantment + family suffix, stable per item", () => {
    const sw = item("longsword", "steel", { rarity: "rare", enchantments: [{ id: "swiftness", power: 1 }, { id: "fire", power: 2 }] });
    const n = nameItem(sw);
    expect(n.tier).toBe("enchanted");
    expect(n.en).toMatch(/^(Flame|Ember|Blaze)(brand|edge|fang|bite|song)$/);
    expect(n.description.en).toBe("Steel Longsword of Fire and Swiftness");
    expect(nameItem(sw)).toEqual(n);
    const guard = nameItem(item("breastplate", "steel", { rarity: "uncommon", enchantments: [{ id: "frost-resistance", power: 2 }] }));
    expect(guard.en).toMatch(/^(Frost|Rime)(guard|ward|shell|mail)$/);
  });

  it("legendary: the proper name is the identity", () => {
    expect(nameItem(A.legendary["excalibur"]!).en).toBe("Excalibur");
    expect(nameItem(A.legendary["sunwake"]!)).toMatchObject({ nl: "Zonnewaak", tier: "legendary" });
  });
});

describe("Universal Armory: generator", () => {
  it("same seed, same item; every generated item is valid", () => {
    expect(generateItem({ seed: 42 })).toEqual(generateItem({ seed: 42 }));
    const rarities = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) {
      const it = generateItem({ seed })!;
      expect(validateItem(it), JSON.stringify(it)).toEqual([]);
      expect(A.types[it.type]!.natural).toBeFalsy();
      rarities.add(it.rarity);
    }
    expect(rarities.has("common") && rarities.has("rare")).toBe(true);
  });

  it("options narrow the result; legendary comes from the hand-made list", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const it = generateItem({ seed, slot: "head", rarity: "epic" })!;
      expect(A.types[it.type]).toMatchObject({ slot: "head" });
      expect(it.enchantments.length).toBeGreaterThan(0);
    }
    const leg = generateItem({ seed: 3, rarity: "legendary", kind: "weapon" })!;
    expect(leg.name).toBeTruthy();
    expect(generateItem({ seed: 1, type: "robe", material: "iron" })).toBeNull();
  });
});

describe("Universal Armory: sets", () => {
  it("pattern sets count matching pieces; bonuses switch on per threshold", () => {
    const ds = (type: string) => item(type, "dragonscale");
    expect(setBonuses([ds("boots")])).toEqual([]);
    const twee = setBonuses([ds("boots"), ds("cap")]);
    expect(twee.map((s) => [s.id, s.count])).toEqual([["full-dragonscale", 2]]);
    const vijf = setBonuses([ds("boots"), ds("cap"), ds("jerkin"), ds("gloves"), ds("leggings")]);
    expect(vijf[0]!.bonuses.map((b) => b.enchantment)).toEqual(["warding", "fire-resistance", "fortitude"]);
  });

  it("fixed sets need their own legendary pieces", () => {
    const s = setBonuses([A.legendary["sunwake"]!, A.legendary["dawnhelm"]!]);
    expect(s[0]).toMatchObject({ id: "dawn-regalia", count: 2 });
  });
});

describe("Universal Armory: adapter to Heldenbord", () => {
  it("reproduces the existing hand-made items closely (placeholder formulas)", () => {
    const hb = (t: string, m: string) => itemToHeldenbord(item(t, m)).voorwerp;
    expect(hb("longsword", "iron")).toMatchObject({ slot: "wapen", schade: 2, prijs: 10 });
    expect(hb("dagger", "iron")).toMatchObject({ schade: 1, snelheid: 2 });
    expect(hb("battleaxe", "iron")).toMatchObject({ schade: 3, snelheid: -2 });
    expect(hb("shortbow", "wood")).toMatchObject({ schade: 1, bereik: 4, snelheid: 1 });
    expect(itemToHeldenbord(item("jerkin", "leather")).effect!.def.mods).toEqual([{ stat: "verdediging", op: "add", v: 1 }]);
    expect(itemToHeldenbord(item("chainmail", "iron")).effect!.def.mods).toEqual([{ stat: "verdediging", op: "add", v: 2 }]);
    expect(hb("round-shield", "wood")).toMatchObject({ slot: "hand" });
  });

  it("six slots: head, feet, legs and gloves fold onto them", () => {
    expect(itemToHeldenbord(item("helmet", "iron")).voorwerp.slot).toBe("hoofd");
    expect(itemToHeldenbord(item("boots", "leather")).voorwerp.slot).toBe("voeten");
    expect(itemToHeldenbord(item("greaves", "iron")).voorwerp.slot).toBe("voeten");
    expect(itemToHeldenbord(item("gauntlets", "iron")).voorwerp.slot).toBe("lichaam");
    expect(itemToHeldenbord(item("amulet", "silver")).voorwerp.slot).toBe("sieraad");
     // de helm en laarzen in standaard.json zijn met deze adapter gemaakt
    const helm = itemToHeldenbord(item("helmet", "iron"));
    expect({ ...helm.voorwerp, fx: undefined }).toEqual({ ...standaardContent.voorwerpen["helm"], fx: undefined });
    expect(helm.effect!.def.mods).toEqual(standaardContent.effecten["helm"]!.mods);
    const laarzen = itemToHeldenbord(item("boots", "leather"));
    expect({ ...laarzen.voorwerp, fx: undefined }).toEqual({ ...standaardContent.voorwerpen["laarzen"], fx: undefined });
  });

  it("stat enchantments work at the table; elemental ones are listed as not yet", () => {
    const hb = itemToHeldenbord(item("breastplate", "steel", { rarity: "rare", enchantments: [{ id: "fortitude", power: 2 }, { id: "fire-resistance", power: 2 }] }));
    expect(hb.effect!.def.mods).toEqual(expect.arrayContaining([{ stat: "leven", op: "add", v: 2 }, { stat: "snelheid", op: "add", v: -1 }]));
    expect(hb.notYet).toEqual(["vuurbestendigheid"]);
    expect(hb.voorwerp.tekst).toMatch(/vuurbestendigheid \(nog zonder regel\)/);
    expect(itemToHeldenbord(item("longsword", "steel", { rarity: "rare", enchantments: [{ id: "sharpness", power: 4 }] })).voorwerp.schade).toBe(4);
  });

  it("a generated item works in a real game: worn on the new head slot it raises defence", () => {
    const c = JSON.parse(JSON.stringify(standaardContent)) as typeof standaardContent;
    const id = addToContent(c, itemToHeldenbord(item("greathelm", "steel", { rarity: "uncommon", enchantments: [{ id: "warding", power: 2 }] })));
    const s = nieuwSpel(c, [{ soort: "strijder" }]);
    const st = s.wezens[0]!;
    const voor = waarde(st, "verdediging", c);
    const stuk = legIn(s, st, c, id)!;
    expect(stuk).toBeTruthy();
    expect(draag(s, c, st.id, stuk.id).ok).toBe(true);
    expect(st.slots.hoofd).toBe(id);
    expect(waarde(st, "verdediging", c)).toBe(voor + 2 + 1); // helm 15×1.2/8 → 2, warding 2 → +1
  });
});
