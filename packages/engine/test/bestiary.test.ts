import { describe, expect, it } from "vitest";
import {
  standardBestiary as B, validateBestiary, resistances, hybrid, toHeldenbord, healthOf, magickaOf, fatigueOf,
  imagePrompt, findSpecies, bestiaryNamesNl, bestiaryAttacksNl, ATTRIBUTES, type Species,
} from "../src/bestiary.ts";
import { standaardContent } from "../src/content.ts";

const sp = (id: string): Species => {
  const s = B.species[id];
  if (!s) throw new Error(id);
  return s;
};

describe("Universal Bestiary", () => {
  it("de standaardcatalogus is geldig", () => {
    expect(validateBestiary(B)).toEqual([]);
    expect(Object.keys(B.species).length).toBeGreaterThanOrEqual(110);
  });

  it("validatie geeft Nederlandse meldingen", () => {
    const kapot = { ...B, species: { x: { ...sp("orc"), traits: ["living", "undead", "bestaat-niet"] } } };
    const f = validateBestiary(kapot);
    expect(f.some((m) => m.includes("bestaat-niet"))).toBe(true);
    expect(f.some((m) => m.includes('plek "nature"'))).toBe(true);
  });

  it("de mens is het ijkpunt: 40 overal (TES-schaal)", () => {
    for (const a of ATTRIBUTES) expect(sp("human").attributes[a]).toBe(40);
    expect(magickaOf(sp("human"))).toBe(40);
    expect(fatigueOf(sp("human"))).toBe(160);
  });

  it("weerstanden = eigen waarden + kenmerken, begrensd", () => {
    const troll = resistances(sp("troll"));
    expect(troll.fire).toBe(-50);
    expect(troll.physical).toBe(10); // thick hide
    const fire = resistances(sp("fire-elemental"));
    expect(fire.fire).toBe(100);
    expect(fire.frost).toBe(-75);
    expect(resistances(sp("treant")).fire).toBe(-50);
    expect(resistances(sp("ghost")).physical).toBe(75);
  });

  it("health-terugval volgt (str + end) / 2 × maat", () => {
    const zonder = { ...sp("orc"), health: undefined };
    expect(healthOf(zonder)).toBe(60);
  });

  it("hybride is deterministisch en mengt attributen gewogen", () => {
    const h1 = hybrid(sp("troll"), sp("dragon"), B, { weight: 0.6 });
    const h2 = hybrid(sp("troll"), sp("dragon"), B, { weight: 0.6 });
    expect(h1).toEqual(h2);
    expect(h1.name).toBe("Troll-dragon");
    expect(h1.attributes.str).toBe(125); // 0.6×85 + 0.4×180 = 123 → 125
    expect(h1.size).toBe("large");
    expect(h1.traits).toContain("regeneration");
    expect(h1.traits).toContain("wings");
    expect(h1.traits).toContain("fire-breath");
    // één huid: de dominante ouder (troll) wint
    expect(h1.traits).toContain("thick-hide");
    expect(h1.traits).not.toContain("scales");
    expect(validateBestiary({ ...B, species: { h: h1 } })).toEqual([]);
  });

  it("hybride: gewicht omdraaien maakt de andere ouder dominant", () => {
    const h = hybrid(sp("troll"), sp("dragon"), B, { weight: 0.3 });
    expect(h.name).toBe("Dragon-troll");
    expect(h.traits).toContain("scales");
    expect(h.size).toBe("gargantuan");
  });

  it("hybride: take, add, remove en uitsluiting", () => {
    const h = hybrid(sp("goblin"), sp("minotaur"), B, { take: { str: "b" }, add: ["rage"], remove: ["horns"] });
    expect(h.attributes.str).toBe(90);
    expect(h.traits).not.toContain("horns");
    expect(h.traits).toContain("rage");
    expect(h.traits).not.toContain("cowardly"); // cowardly sluit rage uit
  });

  it("hybride: een andere maat schaalt health mee", () => {
    const h = hybrid(sp("orc"), sp("orc"), B, { size: "large" });
    expect(h.health).toBe(160);
  });

  it("adapter: bestaande monsters komen er ongeveer uit", () => {
    const g = toHeldenbord(sp("goblin"), B, standaardContent).def.basis;
    expect(g.leven).toBe(4);
    expect(g.snelheid).toBe(7);
    const h = toHeldenbord(sp("human")).def.basis;
    expect(h.snelheid).toBe(6);
    const giant = toHeldenbord(sp("giant")).def;
    expect(giant.basis.leven).toBe(16);
    expect(giant.wapen?.schade).toBe(4);
  });

  it("adapter: alles binnen de grenzen, zwak/bestand en vliegen", () => {
    for (const s of Object.values(B.species)) {
      const { def } = toHeldenbord(s, B, standaardContent);
      expect(def.basis.leven).toBeGreaterThanOrEqual(1);
      expect(def.basis.leven).toBeLessThanOrEqual(30);
      expect(def.basis.kracht).toBeLessThanOrEqual(12);
      expect(def.basis.verdediging).toBeLessThanOrEqual(12);
      expect(def.basis.snelheid).toBeLessThanOrEqual(8);
      expect(def.basis.reductie).toBeLessThanOrEqual(0.9);
    }
    const troll = toHeldenbord(sp("troll"));
    expect(troll.zwak).toEqual(["fire"]);
    const dragon = toHeldenbord(sp("dragon"), B, standaardContent);
    expect(dragon.def.aard).toContain("vliegend");
    expect(dragon.kenmerken).toContain("action:vuuradem");
  });

  it("samengevoegde wezens zijn te vinden onder hun oude naam", () => {
    expect(findSpecies("Drow")?.[0]).toBe("elf");
    expect(findSpecies("gnoll")?.[0]).toBe("hyenafolk");
    expect(findSpecies("Specter")?.[0]).toBe("ghost");
    expect(findSpecies("warg")?.[0]).toBe("wolf");
  });

  it("religieuze wezens en dieren zitten erin, met hun eigen aard", () => {
    expect(sp("angel").traits).toContain("celestial");
    expect(sp("demon").traits).toContain("fiend");
    expect(resistances(sp("imp")).fire).toBe(75);
    expect(sp("wolf").taxonomy.order).toBe("animal");
    expect(toHeldenbord(sp("rat")).def.basis.leven).toBeGreaterThanOrEqual(1);
  });

  it("elke soort en elke aanval heeft een Nederlandse naam voor de app", () => {
    for (const [id, s] of Object.entries(B.species)) {
      expect(bestiaryNamesNl[id], id).toBeTruthy();
      for (const a of s.attacks) expect(bestiaryAttacksNl[a.name], a.name).toBeTruthy();
    }
  });

  it("beeldprompt bevat soort, uiterlijk en de gedeelde stijl", () => {
    const p = imagePrompt(sp("troll"));
    expect(p).toContain("large troll");
    expect(p).toContain("thick hide");
    expect(p).toContain("aged parchment");
  });
});
