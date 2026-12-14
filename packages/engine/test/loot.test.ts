import { describe, expect, it } from "vitest";
import {
  standardLoot as L, validateLoot, describeLoot, derivedTable, tableFor, rollLoot, maxGrade, essenceOf, lootToHeldenbord,
  addLootToContent, type Drop,
} from "../src/loot.ts";
import { standardBestiary as B } from "../src/bestiary.ts";
import { validateItem } from "../src/armory.ts";
import { standaardContent } from "../src/content.ts";
import { gebruik, nieuwSpel, plaatsMonster } from "../src/spel.ts";
import { legIn } from "../src/rugzak.ts";

const sp = (id: string) => B.species[id]!;

describe("Loot library: catalogue", () => {
  it("is consistent: grades, materials are armory materials, tables resolve", () => {
    expect(validateLoot()).toEqual([]);
    expect(Object.keys(L.bases).length).toBeGreaterThanOrEqual(80);
  });

  it("names: base × grade, in English and Dutch (de/het inflection, IJ)", () => {
    expect(describeLoot({ base: "potion-healing", grade: 0 }).name).toEqual({ en: "Minor Potion of Healing", nl: "Kleine helende drank" });
    expect(describeLoot({ base: "potion-healing", grade: 1 }).name).toEqual({ en: "Potion of Healing", nl: "Helende drank" });
    expect(describeLoot({ base: "gem-ruby", grade: 3 }).name).toEqual({ en: "Flawless Ruby", nl: "Smetteloze robijn" });
    expect(describeLoot({ base: "gem-quartz", grade: 0 }).name.nl).toBe("Ruw kwarts");
    expect(describeLoot({ base: "material:refined", material: "mithril" }).name).toEqual({ en: "Mithril Ingot", nl: "Mithrilstaaf" });
    expect(describeLoot({ base: "material:raw", material: "iron" }).name.nl).toBe("IJzererts");
    expect(describeLoot({ base: "part:claws", species: "troll" }, { speciesNl: { troll: "Trol" } }).name).toEqual({ en: "Troll Claw", nl: "Klauw van een trol" });
  });

  it("value grows with grade, material tier and species level", () => {
    const v = (g: number) => describeLoot({ base: "gem-ruby", grade: g }).value;
    expect(v(4)).toBe(16 * v(0));
    expect(describeLoot({ base: "material:refined", material: "starmetal" }).value).toBeGreaterThan(describeLoot({ base: "material:refined", material: "iron" }).value);
    expect(describeLoot({ base: "part:scales", species: "dragon" }).value).toBeGreaterThan(describeLoot({ base: "part:scales", species: "lizardfolk" }).value);
  });
});

describe("Loot library: tables follow from the species", () => {
  it("traits give parts, domain gives essence, tool-users carry gold and gear", () => {
    const troll = derivedTable(sp("troll"));
    expect(troll.always).toEqual(expect.arrayContaining([{ parts: 1, chance: 0.7 }]));
    expect(essenceOf(sp("skeleton"))).toBe("grave-dust");
    expect(essenceOf(sp("ghost"))).toBe("ectoplasm");
    const orc = derivedTable(sp("orc"));
    expect(orc.gold).toBeTruthy();
    expect(orc.entries.some((e) => e.armory)).toBe(true);
    expect(derivedTable(sp("giant-spider")).gold).toBeUndefined();
  });

  it("a hand-made table can extend the derived one: the dragon's hoard", () => {
    const t = tableFor("dragon")!;
    expect(t.gold).toEqual([200, 600]);
    expect(t.always!.some((a) => a.parts)).toBe(true);
    expect(t.entries.some((e) => e.pick?.kind === "gem")).toBe(true);
  });

  it("grade follows the level", () => {
    expect(maxGrade(1)).toBe(0);
    expect(maxGrade(12)).toBe(2);
    expect(maxGrade(40)).toBe(4);
  });
});

describe("Loot library: rolling", () => {
  const alles = (d: Drop[]) => d.map((x) => ("loot" in x ? x.loot.base : `armory:${x.armory.type}`));

  it("same seed, same loot; every drop is a valid item", () => {
    expect(rollLoot("orc", { seed: 7 })).toEqual(rollLoot("orc", { seed: 7 }));
    for (const id of Object.keys(B.species)) {
      for (let seed = 1; seed <= 20; seed++) {
        const r = rollLoot(id, { seed });
        expect(r.gold).toBeGreaterThanOrEqual(0);
        for (const d of r.items) {
          if ("loot" in d) expect(() => describeLoot(d.loot)).not.toThrow();
          else expect(validateItem(d.armory)).toEqual([]);
        }
      }
    }
  });

  it("a troll drops troll parts; a dragon sits on a hoard of gems", () => {
    const troll = Array.from({ length: 30 }, (_, i) => rollLoot("troll", { seed: i + 1 }).items).flat();
    expect(troll.some((d) => "loot" in d && d.loot.base.startsWith("part:") && d.loot.species === "troll")).toBe(true);
    const draak = rollLoot("dragon", { seed: 3 });
    expect(draak.gold).toBeGreaterThanOrEqual(200);
    expect(alles(draak.items).length).toBeGreaterThanOrEqual(4);
  });

  it("named containers work without a species", () => {
    const kist = rollLoot("chest-small", { seed: 11, level: 3 });
    expect(kist.items.length).toBeGreaterThanOrEqual(2);
    expect(kist.items.every((d) => !("loot" in d) || !d.loot.base.startsWith("part:"))).toBe(true);
  });

  it("higher levels give better grades", () => {
    const grades = (level: number) => Array.from({ length: 40 }, (_, i) => rollLoot("chest-small", { seed: i + 1, level }).items)
      .flat().flatMap((d) => ("loot" in d && d.loot.grade != null ? [d.loot.grade] : []));
    const gem = (a: number[]) => a.reduce((n, x) => n + x, 0) / a.length;
    expect(gem(grades(30))).toBeGreaterThan(gem(grades(1)) + 1.5);
  });
});

describe("Loot library: adapter to Heldenbord", () => {
  it("minor healing and magicka are today's potions", () => {
    for (const [base, grade, oud] of [["potion-healing", 0, "leven1"], ["potion-healing", 1, "leven2"], ["potion-healing", 2, "leven3"], ["potion-magicka", 0, "mana1"]] as const) {
      const v = lootToHeldenbord({ base, grade }).voorwerp;
      const o = standaardContent.voorwerpen[oud]!;
      expect({ naam: v.naam, gebruik: v.gebruik, prijs: v.prijs, tekst: v.tekst, drank: v.drank, beeld: (v.beeld as { van: string }).van })
        .toEqual({ naam: o.naam, gebruik: o.gebruik, prijs: o.prijs, tekst: o.tekst, drank: o.drank, beeld: o.beeld });
    }
  });

  it("bombs, cures and buffs use existing rules; resistances are 'not yet'", () => {
    expect(lootToHeldenbord({ base: "frost-bomb" }).voorwerp.gebruik).toEqual(standaardContent.voorwerpen["ijsbom"]!.gebruik);
    expect(lootToHeldenbord({ base: "antidote" }).voorwerp.gebruik!.stappen).toEqual([{ soort: "weghalen", toestand: "vergiftigd" }]);
    const kracht = lootToHeldenbord({ base: "potion-strength", grade: 2 });
    expect(kracht.effect!.def).toMatchObject({ duur: 3, mods: [{ stat: "kracht", op: "add", v: 2 }] });
    expect(lootToHeldenbord({ base: "potion-fire-resistance", grade: 1 }).notYet).toEqual(["bescherming tegen vuur"]);
    expect(lootToHeldenbord({ base: "gem-ruby", grade: 3 }).voorwerp.tekst).toBe("waard 280 goud");
  });

  it("a rolled potion works in a real game", () => {
    const c = JSON.parse(JSON.stringify(standaardContent)) as typeof standaardContent;
    const id = addLootToContent(c, lootToHeldenbord({ base: "potion-strength", grade: 0 }));
    const s = nieuwSpel(c, [{ soort: "strijder" }]);
    plaatsMonster(s, c, "trol");
    const st = s.wezens[0]!;
    const stuk = legIn(s, st, c, id)!;
    expect(gebruik(s, c, st.id, stuk.id, st.id).ok).toBe(true);
    expect(st.fx.some((a) => a.fx === `loot_${id}`)).toBe(true);
  });
});
