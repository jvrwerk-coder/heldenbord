import { describe, expect, it } from "vitest";
import {
  type Content, type GameState, type Wezen,
  beurtKlaar, biedTalenten, doeActie, doeAf, draag, drinkGordel, geef, geefXp, kiesTalent, monsterBeurt,
  nieuwSpel, plaatsMonster, sorteer, stat, standaardContent, verplaats, voegEffectToe, haalEffectWeg,
  legIn, waarde, zin, zoek, vrijeVakken, past, kiesDoelwit, doelwitKansen, verloren, eindeGevecht, gewonnen, rust, beginGevecht, geefBuit, verdeelGrond, raapOp,
} from "../src/index.ts";

const c: Content = standaardContent;
const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** ploeg: tovenaar + uil, strijder, jager */
function spel(seed = 7): GameState {
  return nieuwSpel(c, [{ soort: "tovenaar" }, { soort: "uil", baas: 0 }, { soort: "strijder" }, { soort: "jager" }], seed);
}
const wie = (s: GameState, naam: string): Wezen => s.wezens.find((w) => w.naam === naam)!;
/** zet iemand aan de beurt (voor tests die over één actie gaan) */
function beurtVan(s: GameState, w: Wezen) {
  s.beurt = w.id;
  s.gedaan = false;
}

describe("waarden en effecten (CLAUDE.md §8)", () => {
  it("1. Maliënkolder: verdediging +2 en snelheid −1; uitleg klopt", () => {
    const s = spel();
    const st = wie(s, "Strijder");
    legIn(s, st, c, "malie");
    const stuk = st.rugzak.find((x) => x.item === "malie")!;
    expect(draag(s, c, st.id, stuk.id).ok).toBe(true);
    expect(waarde(st, "verdediging", c)).toBe(2 + 2 + 1); // basis 2, malie +2, schild +1
    expect(waarde(st, "snelheid", c)).toBe(4);
    expect([...stat(st, "verdediging", c).uitleg].sort()).toEqual(["Maliënkolder +2", "Schild +1", "basis 2"]);
  });

  it("2. twee reduce-bronnen van 30% geven 51%", () => {
    const s = spel();
    const t = wie(s, "Tovenaar");
    t.fx.push({ fx: "ring", src: "slot:sieraad", left: null });
    voegEffectToe(s, c, t, "zegen", null);
    expect(waarde(t, "reductie", c)).toBeCloseTo(0.51);
  });

  it("3. bevroren + versneld ⇒ snelheid 0; na het ontdooien weer dubbel", () => {
    const s = spel();
    const t = wie(s, "Tovenaar");
    t.basis.snelheid = 3;
    voegEffectToe(s, c, t, "snel", null);
    voegEffectToe(s, c, t, "ijs", null);
    expect(waarde(t, "snelheid", c)).toBe(0);
    haalEffectWeg(s, c, t, (fx) => fx === "ijs");
    expect(waarde(t, "snelheid", c)).toBe(6);
  });

  it("4. na bevriezen 2 rondes weerstand; een nieuw hard effect lukt dan niet", () => {
    const s = spel();
    const t = wie(s, "Tovenaar");
    voegEffectToe(s, c, t, "ijs", null);
    haalEffectWeg(s, c, t, (fx) => fx === "ijs");
    expect(voegEffectToe(s, c, t, "verdoofd", null)).toBe(false);
    expect(t.fx.find((a) => a.fx === "weerstand")?.left).toBe(2);
  });

  it("5. kikker vervangt kracht, verdediging en snelheid; daarna weer de oude", () => {
    const s = spel();
    const st = wie(s, "Tovenaar"); // zonder harnas: dat telt na de set gewoon nog mee, zoals in het prototype
    voegEffectToe(s, c, st, "kikker", null);
    expect([waarde(st, "kracht", c), waarde(st, "verdediging", c), waarde(st, "snelheid", c)]).toEqual([0, 0, 2]);
    haalEffectWeg(s, c, st, (fx) => fx === "kikker");
    expect([waarde(st, "kracht", c), waarde(st, "verdediging", c), waarde(st, "snelheid", c)]).toEqual([1, 1, 5]);
  });

  it("6. vergif doet 1 schade per ronde en verloopt na 3 rondes", () => {
    const s = spel();
    const st = wie(s, "Strijder");
    voegEffectToe(s, c, st, "gif", null);
    const voor = st.nu.leven;
    const ronde = s.ronde;
    while (s.ronde < ronde + 3) beurtKlaar(s, c);
    expect(st.nu.leven).toBe(voor - 3);
    expect(st.fx.some((a) => a.fx === "gif")).toBe(false);
  });

  it("12. grenzen: niets boven het maximum of onder het minimum", () => {
    const s = spel();
    const st = wie(s, "Strijder");
    for (let i = 0; i < 20; i++) st.fx.push({ fx: "t_sterk", src: `x${i}`, left: null });
    expect(waarde(st, "kracht", c)).toBe(12);
    st.basis.verdediging = -5;
    st.fx = st.fx.filter((a) => a.src !== "slot:hand" && a.src !== "slot:lichaam");
    expect(waarde(st, "verdediging", c)).toBe(0);
  });
});

describe("groei", () => {
  it("7. XP-overloop: van niveau 1 naar 3 in één keer; restant klopt; 2 open keuzes", () => {
    const s = spel();
    const t = wie(s, "Tovenaar");
    geefXp(s, c, t, 10 + 20 + 4, "test");
    expect(t.niveau).toBe(3);
    expect(t.xp).toBe(4);
    expect(t.open).toBe(2);
    expect(waarde(t, "leven", c)).toBe(8);
    expect(waarde(wie(s, "Uil"), "leven", c)).toBe(5); // familiar groeit mee
  });

  it("8. talentaanbod respecteert klasse, maximum en voorwaarde", () => {
    const s = spel();
    const st = wie(s, "Strijder");
    st.open = 1;
    biedTalenten(s, c, st.id);
    for (const id of st.aanbod!) {
      const t = c.talenten[id]!;
      expect(["alle", "strijd"]).toContain(t.klasse);
    }
    expect(kiesTalent(s, c, st.id, st.aanbod![0]!).ok).toBe(true);
    expect(st.open).toBe(0);
  });

  it("9. meesterschap gaat precies na de 10e treffer in", () => {
    const s = spel();
    const st = wie(s, "Strijder");
    st.treffers.zwaard = 9;
    plaatsMonster(s, c, "reus");
    const reus = wie(s, "Bergreus 1");
    reus.basis.leven = 30;
    reus.nu.leven = 30;
    reus.basis.verdediging = 0;
    st.basis.kracht = 12; // altijd raak
    beurtVan(s, st);
    doeActie(s, c, st.id, "aanval", reus.id);
    expect(st.treffers.zwaard).toBe(10);
    expect(s.log.some((e) => e.t === "meester")).toBe(true);
  });

  it("11. monsters schalen met het groepsniveau", () => {
    const s = spel();
    for (const n of ["Tovenaar", "Strijder", "Jager"]) geefXp(s, c, wie(s, n), 10 + 20, "test"); // allemaal niveau 3
    plaatsMonster(s, c, "trol");
    const trol = wie(s, "Trol 1");
    expect(waarde(trol, "leven", c)).toBe(8 + 4);
    expect(waarde(trol, "kracht", c)).toBe(3 + 1);
  });
});

describe("rugzak, gordel en uitrusting", () => {
  it("10. wisselen zet het oude in de rugzak; afdoen bij een volle rugzak wordt geweigerd", () => {
    const s = spel();
    const st = wie(s, "Strijder");
    const bijl = st.rugzak.find((x) => x.item === "bijl")!;
    expect(draag(s, c, st.id, bijl.id).ok).toBe(true);
    expect(st.slots.wapen).toBe("bijl");
    expect(st.rugzak.some((x) => x.item === "zwaard")).toBe(true);
    while (legIn(s, st, c, "edelsteen"));
    expect(vrijeVakken(st, c)).toBe(0);
    const r = doeAf(s, c, st.id, "hand");
    expect(r.ok).toBe(false);
    expect(st.slots.hand).toBe("schild");
  });

  it("raster: een zwaard van 1 × 3 past niet in een gat van 1 × 2, en een volle rugzak weigert", () => {
    const s = spel();
    const j = wie(s, "Jager");
    j.rugzak = [];
    for (let x = 0; x < 8; x++) for (let y = 0; y < 5; y++) if (!(x === 0 && y < 2)) j.rugzak.push({ id: `e${x}${y}`, item: "edelsteen", x, y });
    expect(past(j, c, "zwaard", 0, 0)).toBe(false);
    expect(past(j, c, "dolk", 0, 0)).toBe(true);
    expect(legIn(s, j, c, "zwaard")).toBeNull();
    const t = wie(s, "Tovenaar");
    expect(geef(s, c, t.id, t.rugzak[0]!.id, j.id).ok).toBe(true); // twee dranken van 1 × 1 passen nog
    expect(geef(s, c, t.id, t.rugzak[0]!.id, j.id).ok).toBe(true);
    expect(geef(s, c, t.id, t.rugzak[0]!.id, j.id)).toEqual({ ok: false, reden: "Past niet in de rugzak van Jager." });
  });

  it("verplaatsen en draaien in het raster", () => {
    const s = spel();
    const st = wie(s, "Strijder");
    const bijl = st.rugzak.find((x) => x.item === "bijl")!;
    st.rugzak = [bijl];
    expect(verplaats(s, c, st.id, bijl.id, 5, 0, true).ok).toBe(true); // 3 × 2
    expect(verplaats(s, c, st.id, bijl.id, 6, 0, true).ok).toBe(false);
  });

  it("gordel: drinken haalt één drank uit de rugzak; daarna is hij op", () => {
    const s = spel();
    const j = wie(s, "Jager");
    j.nu.leven = 3;
    expect(drinkGordel(s, c, j.id, 0).ok).toBe(true);
    expect(j.nu.leven).toBe(5);
    expect(drinkGordel(s, c, j.id, 0).ok).toBe(true);
    const r = drinkGordel(s, c, j.id, 0);
    expect(r.ok).toBe(false);
    expect(j.gordel[0]).toBe("leven1"); // het vak blijft staan
  });

  it("drinken mag ook buiten je beurt en kost geen actie", () => {
    const s = spel();
    const st = wie(s, "Strijder");
    s.beurt = wie(s, "Tovenaar").id;
    st.nu.leven = 5;
    expect(drinkGordel(s, c, st.id, 0).ok).toBe(true);
    expect(s.gedaan).toBe(false);
  });
});

describe("gevecht: besluiten van 13 december", () => {
  it("één actie per beurt is vast", () => {
    const s = spel();
    plaatsMonster(s, c, "trol");
    const t = wie(s, "Tovenaar");
    beurtVan(s, t);
    expect(doeActie(s, c, t.id, "vuur", wie(s, "Trol 1").id).ok).toBe(true);
    const r = doeActie(s, c, t.id, "vuur", wie(s, "Trol 1").id);
    expect(r).toEqual({ ok: false, reden: "Tovenaar heeft deze beurt al iets gedaan." });
  });

  it("een spreuk zonder genoeg mana kan niet; er verandert niets", () => {
    const s = spel();
    plaatsMonster(s, c, "trol");
    const t = wie(s, "Tovenaar");
    beurtVan(s, t);
    t.nu.mana = 1;
    const voor = kopie(s);
    const r = doeActie(s, c, t.id, "ijs", wie(s, "Trol 1").id);
    expect(r.ok).toBe(false);
    expect(s).toEqual(voor);
  });

  it("mana: kost bij spreken, +1 terug aan het begin van je eigen beurt", () => {
    const s = spel();
    plaatsMonster(s, c, "trol");
    const t = wie(s, "Tovenaar");
    beurtVan(s, t);
    doeActie(s, c, t.id, "ijs", wie(s, "Trol 1").id);
    expect(t.nu.mana).toBe(4);
    while (s.beurt !== t.id || s.ronde === 1) beurtKlaar(s, c);
    expect(t.nu.mana).toBe(5);
  });

  it("beurtvolgorde op aanvalssnelheid; gelijk = helden eerst", () => {
    const s = spel();
    plaatsMonster(s, c, "goblin"); // 5 + dolk 2 = 7
    const namen = sorteer(s, c, s.wezens.map((w) => w.id)).map((id) => zoek(s, id)!.naam);
    // goblin 7, uil 6, jager 4 + boog 1 = 5, strijder 4, tovenaar 3
    expect(namen).toEqual(["Goblin 1", "Uil", "Jager", "Strijder", "Tovenaar"]);
  });

  it("versnellen schuift iemand naar voren", () => {
    const s = spel();
    const t = wie(s, "Tovenaar");
    voegEffectToe(s, c, t, "snel", null);
    expect(sorteer(s, c, s.wezens.map((w) => w.id))[0]).toBe(t.id);
  });

  it("een bijgeplaatst monster speelt nog deze ronde, op zijn plek", () => {
    const s = spel();
    const eerste = s.beurt!;
    plaatsMonster(s, c, "trol");
    expect(s.volgorde).toContain(wie(s, "Trol 1").id);
    expect(s.volgorde[s.volgorde.length - 1]).toBe(wie(s, "Trol 1").id); // traagste, dus achteraan
    expect(s.beurt).toBe(eerste);
  });

  it("uitwijken: na een boogschot geeft melee nadeel; mist het daardoor, dan 'ontwijkt'", () => {
    let ontweken = 0;
    for (let seed = 1; seed < 200; seed++) {
      const s = spel(seed);
      plaatsMonster(s, c, "trol");
      const j = wie(s, "Jager");
      const trol = wie(s, "Trol 1");
      beurtVan(s, j);
      doeActie(s, c, j.id, "aanval", trol.id);
      expect(j.fx.some((a) => a.fx === "uitwijken")).toBe(true);
      if (!trol.nu.leven) continue;
      beurtVan(s, trol);
      monsterBeurt(s, c, trol.id, j.id);
      if (s.log.some((e) => e.t === "ontwijkt")) ontweken++;
    }
    expect(ontweken).toBeGreaterThan(5);
  });

  it("uitwijken is weg aan het begin van zijn eigen volgende beurt", () => {
    const s = spel();
    const j = wie(s, "Jager");
    voegEffectToe(s, c, j, "uitwijken", null);
    while (s.beurt !== j.id) beurtKlaar(s, c);
    beurtKlaar(s, c);
    while (s.beurt !== j.id) beurtKlaar(s, c);
    expect(j.fx.some((a) => a.fx === "uitwijken")).toBe(false);
  });

  it("het log bevat geen worpgetallen", () => {
    const s = spel();
    plaatsMonster(s, c, "trol");
    for (let i = 0; i < 40; i++) {
      const w = zoek(s, s.beurt);
      if (!w) break; // gevecht voorbij (gewonnen)
      if (w.kant === "kwaad") monsterBeurt(s, c, w.id, wie(s, "Strijder").id);
      else {
        const trol = s.wezens.find((x) => x.kant === "kwaad" && x.nu.leven > 0);
        if (trol) doeActie(s, c, w.id, "aanval", trol.id);
        beurtKlaar(s, c);
      }
    }
    for (const e of s.log) expect(zin(e)).not.toMatch(/\d+\s*\+\s*\d+|d20|nodig|gooit \d/i);
    expect(s.log.some((e) => e.t === "raak" || e.t === "mis")).toBe(true);
  });

  it("een verslagen monster geeft meteen XP; goud en buit pas bij het einde van het gevecht; de buit ligt klaar", () => {
    const s = spel();
    for (const h of s.wezens) while (legIn(s, h, c, "edelsteen"));
    plaatsMonster(s, c, "trol");
    const trol = wie(s, "Trol 1");
    const st = wie(s, "Strijder");
    trol.nu.leven = 1;
    st.basis.kracht = 12;
    beurtVan(s, st);
    doeActie(s, c, st.id, "aanval", trol.id);
    expect(trol.nu.leven).toBe(0);
    expect(st.xp).toBe(6);
    expect(s.goud).toBe(0);
    expect(s.grond).toEqual([]);
    expect(s.buitPot).toHaveLength(1);
    eindeGevecht(s, c);
    expect(s.goud).toBeGreaterThanOrEqual(5);
    expect(s.grond).toContain("leven2");
    expect(s.buitPot).toEqual([]);
    expect(s.vorig?.voorwerpen).toContain("Helende drank");
  });

  it("dezelfde seed geeft hetzelfde gevecht (voor Terug)", () => {
    const speel = () => {
      const s = spel(42);
      plaatsMonster(s, c, "trol");
      const st = wie(s, "Strijder");
      beurtVan(s, st);
      doeActie(s, c, st.id, "aanval", wie(s, "Trol 1").id);
      return s;
    };
    expect(speel()).toEqual(speel());
  });

  it("monster kiest zelf: meestal wie hem aanviel, soms een ander", () => {
    const keuzes: Record<string, number> = {};
    for (let seed = 1; seed <= 400; seed++) {
      const s = spel(seed);
      plaatsMonster(s, c, "trol");
      const trol = wie(s, "Trol 1");
      const j = wie(s, "Jager");
      beurtVan(s, j);
      doeActie(s, c, j.id, "aanval", trol.id);
      if (!trol.nu.leven) continue;
      const doel = kiesDoelwit(s, c, trol)!;
      keuzes[zoek(s, doel)!.naam] = (keuzes[zoek(s, doel)!.naam] ?? 0) + 1;
    }
    const totaal = Object.values(keuzes).reduce((a, b) => a + b, 0);
    expect(keuzes.Jager! / totaal).toBeGreaterThan(0.5);
    expect(Object.keys(keuzes).length).toBeGreaterThan(2); // anderen worden ook gekozen
  });

  it("zonder woede is het doelwit gelijk verdeeld; woede zakt elke ronde", () => {
    const s = spel();
    plaatsMonster(s, c, "trol");
    const trol = wie(s, "Trol 1");
    expect(new Set(doelwitKansen(s, c, trol).map((k) => k.gewicht))).toEqual(new Set([1]));
    trol.woede = { [wie(s, "Jager").id]: 8 };
    const ronde = s.ronde;
    while (s.ronde === ronde) {
      const w = zoek(s, s.beurt)!;
      if (w.kant === "kwaad") monsterBeurt(s, c, w.id, null);
      else beurtKlaar(s, c);
    }
    expect(trol.woede![wie(s, "Jager").id]).toBe(4);
  });

  it("monsterbeurt zonder doelwit kiest zelf en doet iets", () => {
    const s = spel(3);
    plaatsMonster(s, c, "trol");
    const trol = wie(s, "Trol 1");
    beurtVan(s, trol);
    const voor = s.log.length;
    expect(monsterBeurt(s, c, trol.id).ok).toBe(true);
    expect(s.log.slice(voor).some((e) => e.t === "raak" || e.t === "mis" || e.t === "ontwijkt")).toBe(true);
  });

  it("alle helden verslagen: het gevecht stopt (geen eindeloze monsterbeurten); einde gevecht maakt ze wakker", () => {
    const s = spel();
    plaatsMonster(s, c, "trol");
    plaatsMonster(s, c, "trol");
    for (const w of s.wezens) if (w.kant === "goed") w.nu.leven = 0;
    const trol = wie(s, "Trol 1");
    beurtVan(s, trol);
    monsterBeurt(s, c, trol.id);
    expect(verloren(s)).toBe(true);
    expect(s.beurt).toBeNull();
    expect(s.log[s.log.length - 1]!.t).toBe("verloren");
    const lengte = s.log.length;
    beurtKlaar(s, c);
    expect(s.beurt).toBeNull();
    expect(s.log.length).toBe(lengte); // geen nieuwe rondes of "kan niemand raken"
    eindeGevecht(s, c);
    expect(s.wezens.every((w) => w.kant === "goed" && w.nu.leven === 1)).toBe(true);
    expect(s.fase).toBe("tussen");
    expect(s.vorig?.uitslag).toBe("verslagen");
  });

  it("alle monsters verslagen: gewonnen, niemand meer aan de beurt", () => {
    const s = spel();
    plaatsMonster(s, c, "trol");
    const trol = wie(s, "Trol 1");
    const st = wie(s, "Strijder");
    trol.nu.leven = 1;
    st.basis.kracht = 20;
    beurtVan(s, st);
    doeActie(s, c, st.id, "aanval", trol.id);
    beurtKlaar(s, c);
    expect(gewonnen(s)).toBe(true);
    expect(s.beurt).toBeNull();
    expect(s.log[s.log.length - 1]!.t).toBe("gewonnen");
  });

  it("tussen de gevechten: rusten, monsters klaarzetten zonder dat ze aanvallen, dan beginnen", () => {
    const s = spel();
    plaatsMonster(s, c, "trol");
    const st = wie(s, "Strijder");
    st.nu.leven = 2;
    expect(rust(s, c).ok).toBe(false); // midden in een gevecht kan dat niet
    eindeGevecht(s, c);
    expect(s.vorig?.uitslag).toBe("gestopt");
    expect(rust(s, c).ok).toBe(true);
    expect(st.nu.leven).toBe(waarde(st, "leven", c));
    plaatsMonster(s, c, "goblin");
    plaatsMonster(s, c, "goblin");
    expect(s.beurt).toBeNull();
    expect(s.wezens.filter((w) => w.kant === "kwaad").length).toBe(2);
    expect(beginGevecht(s, c).ok).toBe(true);
    expect(s.fase).toBe("gevecht");
    expect(s.beurt).not.toBeNull();
    expect(s.volgorde.length).toBe(6);
  });

  it("een gevecht beginnen kan niet zonder monster", () => {
    const s = spel();
    plaatsMonster(s, c, "trol");
    eindeGevecht(s, c);
    expect(beginGevecht(s, c).ok).toBe(false);
  });
});

describe("buitscherm", () => {
  it("buit ligt klaar; aantikken legt hem in de rugzak van wie je kiest; verdelen deelt de rest uit", () => {
    const s = nieuwSpel(c, [{ soort: "strijder" }, { soort: "jager" }], 5);
    eindeGevecht(s, c);
    geefBuit(s, c, { van: "Kist", goud: 4, voorwerpen: ["leven2", "edelsteen", "zwaard"] });
    expect(s.goud).toBe(4);
    expect(s.grond).toEqual(["leven2", "edelsteen", "zwaard"]);
    const jager = s.wezens.find((w) => w.soort === "jager")!;
    const voor = jager.rugzak.length;
    expect(raapOp(s, c, jager.id, 1).ok).toBe(true);
    expect(jager.rugzak.length).toBe(voor + 1);
    expect(s.grond).toEqual(["leven2", "zwaard"]);
    expect(verdeelGrond(s, c).ok).toBe(true);
    expect(s.grond).toEqual([]);
  });
});
