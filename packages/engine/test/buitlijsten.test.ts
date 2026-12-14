import { describe, expect, it } from "vitest";
import { controleerLijsten, trekLijst, trekAanroep, lijstenVoorSoort, boekVoorwerp, itemNiveau } from "../src/buitlijsten.ts";
import { standaardContent } from "../src/content.ts";
import type { Content, Lijst } from "../src/model.ts";
import { biedTalenten, doeActie, eindeGevecht, geefBuit, leesBoek, nieuwSpel, plaatsMonster } from "../src/spel.ts";
import { legIn } from "../src/rugzak.ts";

const c = standaardContent;
const vast = (...worpen: number[]) => { let i = 0; return () => worpen[i++ % worpen.length]!; };
let seed = 7;
const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** content met eigen testlijsten erbij */
const met = (lijsten: Record<string, Lijst>): Content => ({ ...c, lijsten: { ...c.lijsten, ...lijsten } });

describe("leveled lists: Morrowind-regels", () => {
  it("alle verwijzingen kloppen; alles wat kan vallen bestaat in de content", () => {
    expect(controleerLijsten(c)).toEqual([]);
    expect(Object.keys(c.voorwerpen).length).toBeGreaterThan(1000);
  });

  it("zonder 'alle niveaus' komt alleen het hoogste niveau tot het groepsniveau: de drank groeit mee", () => {
    const naam = (lv: number) => c.voorwerpen[trekLijst(r, c, "l_drank_genees", lv).items[0]!]!.naam;
    expect(naam(1)).toBe("Kleine helende drank");
    expect(naam(5)).toBe("Helende drank");
    expect(naam(9)).toBe("Grote helende drank");
  });

  it("met 'alle niveaus' blijft oud spul ook vallen; regels boven het niveau nooit", () => {
    const l: Lijst = { alleNiveaus: true, regels: [{ niveau: 1, item: "zwaard" }, { niveau: 5, item: "bijl" }, { niveau: 9, item: "boog" }] };
    const cc = met({ t: l });
    const op5 = new Set(Array.from({ length: 60 }, () => trekLijst(r, cc, "t", 5).items[0]));
    expect([...op5].sort()).toEqual(["bijl", "zwaard"]);
    const zonder = met({ t: { ...l, alleNiveaus: false } });
    expect(new Set(Array.from({ length: 30 }, () => trekLijst(r, zonder, "t", 5).items[0]))).toEqual(new Set(["bijl"]));
    expect(trekLijst(r, cc, "t", 0).items).toEqual([]);
  });

  it("kans op niets, gewicht, geneste lijsten en goud", () => {
    const cc = met({
      niets: { kansNiets: 100, regels: [{ niveau: 1, item: "zwaard" }] },
      zwaar: { alleNiveaus: true, regels: [{ niveau: 1, item: "zwaard", gewicht: 9 }, { niveau: 1, item: "bijl" }] },
      nest: { regels: [{ niveau: 1, lijst: "zwaar" }] },
      geld: { regels: [{ niveau: 1, goud: [5, 5] }] },
    });
    expect(trekLijst(r, cc, "niets", 10)).toEqual({ goud: 0, items: [] });
    const n = Array.from({ length: 200 }, () => trekLijst(r, cc, "nest", 1).items[0]).filter((x) => x === "zwaard").length;
    expect(n).toBeGreaterThan(150);
    expect(trekLijst(r, cc, "geld", 1)).toEqual({ goud: 5, items: [] });
  });

  it("aantal: met 'elk' telkens opnieuw, anders één trekking herhaald", () => {
    const l: Lijst = { alleNiveaus: true, regels: [{ niveau: 1, item: "zwaard" }, { niveau: 1, item: "bijl" }] };
    const zonder = trekAanroep(vast(0.1, 0.9, 0.1, 0.9), met({ t: l }), { lijst: "t", aantal: 4 }, 1).items;
    expect(new Set(zonder).size).toBe(1);
    const elk = trekAanroep(vast(0.1, 0.9), met({ t: { ...l, elk: true } }), { lijst: "t", aantal: 4 }, 1).items;
    expect(new Set(elk).size).toBe(2);
  });

  it("onderdelen komen van de soort uit de aanroep; zonder passende soort valt die regel af", () => {
    const delen = Array.from({ length: 40 }, () => trekLijst(r, c, "l_buit_beest", 1, "troll").items).flat();
    expect(delen.some((i) => i.startsWith("b_part-") && i.endsWith("-troll"))).toBe(true);
    const mens = Array.from({ length: 40 }, () => trekLijst(r, c, "l_buit_beest", 1, "human").items).flat();
    expect(mens.some((i) => i.startsWith("b_part-"))).toBe(false);
  });

  it("niveau van armory-voorwerpen: materiaal, kwaliteit, zeldzaamheid", () => {
    const it = (material: string, quality = "common", rarity = "common") => itemNiveau({ kind: "weapon", type: "longsword", material, quality, enchantments: [], rarity });
    expect(it("iron")).toBe(1);
    expect(it("steel")).toBe(3);
    expect(it("mithril", "fine", "rare")).toBe(10 + 1 + 5);
  });

  it("bestiariumsoorten krijgen passende lijsten", () => {
    expect(lijstenVoorSoort("troll").map((a) => a.lijst)).toContain("l_buit_beest");
    expect(lijstenVoorSoort("orc").map((a) => a.lijst)).toContain("l_buit_krijger");
    expect(lijstenVoorSoort("skeleton").map((a) => a.lijst)).toContain("l_buit_geest");
    expect(lijstenVoorSoort("dragon").map((a) => a.lijst)).toContain("l_buit_schat");
  });
});

describe("buit in het spel", () => {
  it("een verslagen monster geeft vaste buit plus wat de lijsten geven, op het groepsniveau", () => {
    let meer = 0;
    for (let sd = 1; sd <= 15; sd++) {
      const s = nieuwSpel(c, [{ soort: "strijder" }, { soort: "tovenaar" }], sd);
      plaatsMonster(s, c, "reus");
      const reus = s.wezens.find((w) => w.soort === "reus")!;
      const st = s.wezens.find((w) => w.soort === "strijder")!;
      reus.nu.leven = 1;
      st.basis.kracht = 30;
      s.beurt = st.id; s.gedaan = false;
      doeActie(s, c, st.id, "aanval", reus.id);
      expect(s.log.some((e) => e.t === "buit")).toBe(false); // nog niet: pas bij het einde
      eindeGevecht(s, c);
      const v = s.vorig!;
      expect(v.goud).toBeGreaterThan(0);
      if (v.voorwerpen.length > 2 || v.goud > 12) meer++;
    }
    expect(meer).toBeGreaterThan(5);
  });

  it("zelfde seed, zelfde buit (Terug geeft precies hetzelfde)", () => {
    const speel = () => {
      const s = nieuwSpel(c, [{ soort: "strijder" }], 99);
      plaatsMonster(s, c, "goblin");
      const g = s.wezens.find((w) => w.soort === "goblin")!;
      const st = s.wezens[0]!;
      g.nu.leven = 1; st.basis.kracht = 30; s.beurt = st.id; s.gedaan = false;
      doeActie(s, c, st.id, "aanval", g.id);
      eindeGevecht(s, c);
      return JSON.stringify(s.vorig);
    };
    expect(speel()).toBe(speel());
  });
});

describe("buit uit andere bronnen (beloning, kist)", () => {
  it("geefBuit trekt de lijsten ook buiten een gevecht en geeft goud aan de groep", () => {
    const s = nieuwSpel(c, [{ soort: "strijder" }], 3);
    eindeGevecht(s, c);
    const voor = s.goud;
    geefBuit(s, c, { van: "De burgemeester", goud: 20, lijsten: [{ lijst: "l_kist_groot" }] });
    expect(s.goud).toBeGreaterThanOrEqual(voor + 20);
    expect(s.log.at(-1)?.t === "buit" || s.log.some((e) => e.t === "buit")).toBe(true);
  });
});

describe("spreukenboeken (MM7)", () => {
  const spel = () => nieuwSpel(c, [{ soort: "tovenaar" }, { soort: "strijder" }]);

  it("een magiër leert de spreuk; het boek is op", () => {
    const s = spel();
    const tov = s.wezens[0]!;
    tov.niveau = 5;
    const stuk = legIn(s, tov, c, boekVoorwerp("kikker"))!;
    expect(leesBoek(s, c, tov.id, stuk.id).ok).toBe(true);
    expect(tov.acties).toContain("kikker");
    expect(tov.rugzak.some((x) => x.id === stuk.id)).toBe(false);
    expect(s.log.at(-1)).toMatchObject({ t: "leert", spreuk: "Kikker" });
  });

  it("te laag niveau, verkeerde klasse of al bekend: het boek blijft", () => {
    const s = spel();
    const [tov, st] = s.wezens as [typeof s.wezens[0], typeof s.wezens[0]];
    const kikker = legIn(s, tov!, c, boekVoorwerp("kikker"))!;
    expect(leesBoek(s, c, tov!.id, kikker.id)).toMatchObject({ ok: false });
    expect(leesBoek(s, c, tov!.id, kikker.id).ok ? "" : (leesBoek(s, c, tov!.id, kikker.id) as { reden: string }).reden).toMatch(/vanaf niveau 5/);
    const vuur = legIn(s, tov!, c, boekVoorwerp("vuur"))!;
    expect(leesBoek(s, c, tov!.id, vuur.id).ok).toBe(false); // kent Vuur al
    const boek = legIn(s, st!, c, boekVoorwerp("genees"))!;
    st!.niveau = 9;
    expect(leesBoek(s, c, st!.id, boek.id).ok).toBe(false); // strijder: geen magie
    expect(tov!.rugzak.some((x) => x.id === kikker.id)).toBe(true);
  });

  it("een talent dat alleen een al bekende spreuk geeft, wordt niet meer aangeboden", () => {
    for (let sd = 1; sd <= 10; sd++) {
      const s = nieuwSpel(c, [{ soort: "tovenaar" }], sd);
      const tov = s.wezens[0]!;
      tov.acties.push("kikker", "zegen", "genees");
      tov.open = 1;
      biedTalenten(s, c, tov.id);
      expect(tov.aanbod).not.toContain("kikker");
      expect(tov.aanbod).not.toContain("genees");
    }
  });
});
