import { describe, expect, it } from "vitest";
import { type GameState, nieuwSpel, plaatsMonster, schatGevecht, schatMetErbij, standaardContent as c } from "../src/index.ts";

const ploeg = [{ soort: "tovenaar" }, { soort: "uil", baas: 0 }, { soort: "strijder" }, { soort: "jager" }];
function met(...monsters: string[]): GameState {
  const s = nieuwSpel(c, ploeg, 5);
  for (const m of monsters) plaatsMonster(s, c, m);
  return s;
}

describe("is dit gevecht haalbaar?", () => {
  it("meer en sterkere monsters = lagere winkans; labels lopen mee", () => {
    const sets = [["goblin"], ["trol"], ["trol", "ijsheks"], ["trol", "ijsheks", "goblin"], ["reus", "trol"], ["reus", "reus", "trol"], ["reus", "reus", "reus", "trol", "trol"]];
    const r = sets.map((m) => ({ m: m.join("+"), ...schatGevecht(met(...m), c)! }));
    expect(r[0]!.winkans).toBeGreaterThanOrEqual(r[r.length - 1]!.winkans);
    expect(r[0]!.zwaarte).toMatch(/makkelijk|leuk/);
    expect(r[r.length - 1]!.zwaarte).toMatch(/zwaar/);
  });

  it("raakt de echte stand niet aan en is herhaalbaar", () => {
    const s = met("trol");
    const voor = JSON.stringify(s);
    const a = schatGevecht(s, c)!;
    expect(JSON.stringify(s)).toBe(voor);
    expect(schatGevecht(s, c)).toEqual(a);
    expect(schatMetErbij(s, c, "reus")!.winkans).toBeLessThanOrEqual(a.winkans);
    expect(JSON.stringify(s)).toBe(voor);
  });

  it("zonder monsters is er niets te schatten", () => {
    expect(schatGevecht(nieuwSpel(c, ploeg, 1), c)).toBeNull();
  });

  it("snel genoeg om bij elke kaart te tonen", () => {
    const s = met("trol", "ijsheks", "goblin");
    const t = Date.now();
    schatMetErbij(s, c, "reus");
    expect(Date.now() - t).toBeLessThan(400);
  });
});
