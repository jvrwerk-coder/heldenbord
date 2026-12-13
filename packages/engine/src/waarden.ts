/**
 * Waarden: altijd opnieuw berekend uit basis + actieve effecten (CLAUDE.md §5.2–5.6).
 * Een effect past nooit zelf een opgeslagen waarde aan.
 */
import type { Content, GameState, StatKey, Wapen, Wezen } from "./model.ts";

/** grenzen per waarde (§5.6) */
export const LIMIT: Record<StatKey, [number, number]> = {
  leven: [1, 30],
  mana: [0, 30],
  kracht: [0, 12],
  verdediging: [0, 12],
  snelheid: [0, 8],
  aanvalssnelheid: [0, 12],
  reductie: [0, 0.9],
};
export const NAAM: Record<StatKey, string> = {
  leven: "Leven",
  mana: "Mana",
  kracht: "Kracht",
  verdediging: "Verdediging",
  snelheid: "Snelheid",
  aanvalssnelheid: "Aanvalssnelheid",
  reductie: "Schadevermindering",
};
/** na zoveel treffers met één wapen: +1 schade (§5.9) */
export const MEESTER = 10;

export interface Waarde {
  v: number;
  /** "basis 2 · Maliënkolder +2 · Schild +1" */
  uitleg: string[];
}

export const fmt = (k: StatKey, v: number) => (k === "reductie" ? `${Math.round(v * 100)}%` : String(v));
const teken = (v: number) => (v > 0 ? `+${v}` : String(v));

/** De gouden regel: set → add → mul-groepen → reduce → toestanden die overrulen → grenzen */
export function stat(w: Wezen, k: StatKey, c: Content): Waarde {
  let base = w.basis[k];
  let uit = [`basis ${fmt(k, base)}`];
  const mods = w.fx.flatMap((a) => {
    const d = c.effecten[a.fx];
    return (d?.mods ?? []).filter((m) => m.stat === k).map((m) => ({ ...m, bron: d!.naam }));
  });
  const set = mods.filter((m) => m.op === "set");
  if (set.length) {
    const laatste = set[set.length - 1]!;
    base = laatste.v;
    uit = [`${laatste.bron}: wordt ${fmt(k, base)}`];
  }
  let v = base;
  // add, per bron samengevat
  const adds = new Map<string, number>();
  for (const m of mods.filter((m) => m.op === "add")) adds.set(m.bron, (adds.get(m.bron) ?? 0) + m.v);
  if (k === "aanvalssnelheid") {
    const wp = wapen(w, c);
    if (wp.snelheid) adds.set(wp.naam, (adds.get(wp.naam) ?? 0) + wp.snelheid);
  }
  for (const [b, n] of adds) {
    v += n;
    uit.push(`${b} ${teken(n)}`);
  }
  // mul: binnen een groep optellen, groepen vermenigvuldigen
  const groepen = new Map<string, { som: number; bronnen: string[] }>();
  for (const m of mods.filter((m) => m.op === "mul")) {
    const g = groepen.get(m.groep ?? "") ?? { som: 0, bronnen: [] };
    g.som += m.v;
    g.bronnen.push(m.bron);
    groepen.set(m.groep ?? "", g);
  }
  for (const g of groepen.values()) {
    v = v * (1 + g.som);
    uit.push(`${g.bronnen.join(" + ")} ×${1 + g.som}`);
  }
  // reduce: op wat overblijft — twee keer 30% = 51%, nooit 100%
  const red = mods.filter((m) => m.op === "reduce");
  if (red.length) {
    let rest = 1 - v;
    for (const m of red) {
      rest *= 1 - m.v;
      uit.push(`${m.bron} ${Math.round(m.v * 100)}%`);
    }
    v = 1 - rest;
  }
  // "niet kunnen" wint van "extra kunnen"
  if ((k === "snelheid" || k === "aanvalssnelheid") && isHard(w, c)) {
    v = 0;
    uit.push("kan niet bewegen");
  }
  const [lo, hi] = LIMIT[k];
  if (v < lo || v > hi) {
    v = Math.min(hi, Math.max(lo, v));
    uit.push(`grens ${fmt(k, v)}`);
  }
  if (k !== "reductie") v = Math.round(v);
  return { v, uitleg: uit };
}

export const waarde = (w: Wezen, k: StatKey, c: Content) => stat(w, k, c).v;

export function heeft(w: Wezen, toestand: string, c: Content): boolean {
  return w.fx.some((a) => c.effecten[a.fx]?.toestand === toestand);
}
export function isHard(w: Wezen, c: Content): boolean {
  return w.fx.some((a) => c.effecten[a.fx]?.hard);
}
export const levend = (w: Wezen) => w.nu.leven > 0;
export const isHeld = (w: Wezen) => w.kant === "goed" && !w.baas;

/** welk wapen gebruikt dit wezen nu: effect (kikkertong) > gedragen wapen > eigen wapen > vuisten */
export function wapen(w: Wezen, c: Content): Wapen {
  for (let i = w.fx.length - 1; i >= 0; i--) {
    const d = c.effecten[w.fx[i]!.fx];
    if (d?.wapen) return d.wapen;
  }
  const id = w.slots.wapen;
  const item = id ? c.voorwerpen[id] : undefined;
  if (id && item?.schade != null) return { id, naam: item.naam, schade: item.schade, bereik: item.bereik, snelheid: item.snelheid };
  return w.wapen ?? { naam: "vuisten", schade: 1 };
}

/** wapenschade, +1 met meesterschap */
export function wapenSchade(w: Wezen, c: Content): number {
  const wp = wapen(w, c);
  return wp.schade + (wp.id && (w.treffers[wp.id] ?? 0) >= MEESTER ? 1 : 0);
}

/** gemiddeld niveau van de helden (voor monsterschaling) */
export function groepsniveau(s: GameState): number {
  const h = s.wezens.filter(isHeld);
  if (!h.length) return 1;
  return Math.max(1, Math.round(h.reduce((a, w) => a + (w.niveau ?? 1), 0) / h.length));
}
