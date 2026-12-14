/**
 * The Universal Loot Library — see docs/loot.md.
 *
 * Everything a fight can leave behind that is not a weapon or armour (consumables, valuables,
 * materials, monster parts, essences, keys, curiosities), modular as base × grade.
 * An adapter turns a loot item into a Heldenbord item. Distribution is by leveled lists
 * (Morrowind-style), in buitlijsten.ts.
 */
import type { BeeldVariant, Content, Doel, EffectDef, Mod, Stap, VoorwerpDef } from "./model.ts";
import { type Species, standardBestiary } from "./bestiary.ts";
import { standardArmory } from "./armory.ts";
import basesData from "../content/loot/bases.json" with { type: "json" };
import gradesData from "../content/loot/grades.json" with { type: "json" };
import materialsData from "../content/loot/materials.json" with { type: "json" };
import partsData from "../content/loot/parts.json" with { type: "json" };
import essencesData from "../content/loot/essences.json" with { type: "json" };

// ---------- catalogue types ----------

export const LOOT_CATEGORIES = ["consumable", "valuable", "material", "part", "essence", "key", "curiosity"] as const;
export type LootCategory = (typeof LOOT_CATEGORIES)[number];

/** what a consumable does, ruleset-neutral */
export type LootUse =
  | { type: "heal"; resource: "health" | "magicka"; amount: number[]; target?: "self" | "friend" }
  | { type: "buff"; stat: "strength" | "speed" | "defence"; amount: number[]; rounds: number; target?: "self" | "friend" }
  | { type: "cure"; condition: "poisoned" }
  | { type: "damage"; amount: number[]; ranged?: boolean }
  | { type: "freeze"; ranged?: boolean }
  | { type: "poison"; ranged?: boolean }
  | { type: "resist"; element: string }
  | { type: "special"; what: string };

export interface LootBase {
  /** "{g}" is replaced by the grade word */
  name: string;
  nl: string;
  nlHet?: boolean;
  category: LootCategory;
  kind: string;
  value: number;
  weight: number;
  size: [number, number];
  icon: string;
  tint?: string;
  /** which grade words: potion (Minor…Supreme) or cut (Rough…Perfect) */
  graded?: "potion" | "cut";
  use?: LootUse;
  tags?: string[];
  /** fits in the belt */
  belt?: boolean;
}

export interface Grades {
  potion: string[];
  cut: string[];
  value: number[];
  minLevel: number[];
  nl: { potion: [string, string][]; cut: [string, string][] };
}

export interface PartDef { name: string; nl: string; nlHet?: boolean; value: number; icon: string; tint?: string }
export interface EssenceDef extends PartDef { domain?: string; trait?: string }
export interface MaterialForms {
  /** per armory material category: [raw, refined] = [English, Dutch suffix, icon, value factor] */
  forms: Record<string, [string, string, string, number][]>;
  noRaw: string[];
  nouns: Record<string, string>;
}

export interface LootLibrary {
  bases: Record<string, LootBase>;
  grades: Grades;
  materials: MaterialForms;
  parts: Record<string, PartDef>;
  essences: Record<string, EssenceDef>;
}

export const standardLoot: LootLibrary = {
  bases: basesData as unknown as Record<string, LootBase>,
  grades: gradesData as unknown as Grades,
  materials: materialsData as unknown as MaterialForms,
  parts: partsData as Record<string, PartDef>,
  essences: essencesData as Record<string, EssenceDef>,
};

/**
 * One loot item: only its choices.
 * base: a key of bases, or "part:<trait>" (+ species), "essence:<id>", "material:raw" / "material:refined" (+ material).
 */
export interface LootItem {
  base: string;
  grade?: number;
  material?: string;
  species?: string;
}

// ---------- describing an item ----------

export interface LootInfo {
  name: { en: string; nl: string };
  category: LootCategory;
  kind: string;
  value: number;
  weight: number;
  size: [number, number];
  beeld: BeeldVariant;
  use?: LootUse;
  tags: string[];
  belt: boolean;
}

/** Dutch species names, when known (the bestiary's Dutch names can be passed in) */
export interface LootContext { lib?: LootLibrary; speciesNl?: Record<string, string> }

/** first letter capital; Dutch "ij" counts as one letter */
const hoofd = (s: string) => (/^ij/i.test(s) ? "IJ" + s.slice(2) : s.charAt(0).toUpperCase() + s.slice(1));
const netjes = (s: string) => hoofd(s.replace(/\s+/g, " ").trim());

function flesIcoon(icon: string, grade: number): string {
  return /^fles\/(leven|mana)$/.test(icon) ? `${icon}${Math.min(3, Math.max(1, grade))}` : icon;
}
function beeldVan(icon: string, tint: string | undefined, grade: number): BeeldVariant {
  const b: BeeldVariant = { van: flesIcoon(icon, grade) };
  if (tint) b.tint = tint;
  return b;
}

export function describeLoot(item: LootItem, ctx: LootContext = {}): LootInfo {
  const L = ctx.lib ?? standardLoot;
  const g = item.grade ?? 0;
  if (item.base.startsWith("part:")) {
    const trait = item.base.slice(5);
    const p = L.parts[trait];
    if (!p) throw new Error(`unknown part ${trait}`);
    const sp = item.species ? standardBestiary.species[item.species] : undefined;
    const spEn = sp?.name ?? "Creature";
    const spNl = (item.species && ctx.speciesNl?.[item.species]) ?? spEn;
    return {
      name: { en: `${spEn} ${p.name}`, nl: netjes(`${p.nl} van een ${spNl.toLowerCase()}`) },
      category: "part", kind: "part", tags: ["part", trait], belt: false,
      value: Math.round(p.value * (1 + (sp?.level ?? 1) / 5)), weight: 0.3, size: [1, 1],
      beeld: beeldVan(p.icon, p.tint, 2),
    };
  }
  if (item.base.startsWith("essence:")) {
    const e = L.essences[item.base.slice(8)];
    if (!e) throw new Error(`unknown essence ${item.base}`);
    return {
      name: { en: e.name, nl: e.nl }, category: "essence", kind: "essence", tags: ["essence"], belt: false,
      value: e.value, weight: 0.1, size: [1, 1], beeld: beeldVan(e.icon, e.tint, 2),
    };
  }
  if (item.base.startsWith("material:")) {
    const refined = item.base === "material:refined";
    const m = item.material ? standardArmory.materials[item.material] : undefined;
    if (!m) throw new Error(`unknown material ${item.material}`);
    const [en, nlSuffix, icon, factor] = L.materials.forms[m.category]![refined ? 1 : 0]!;
    return {
      name: { en: `${m.name} ${en}`, nl: netjes(`${L.materials.nouns[item.material!] ?? m.name.toLowerCase()}${nlSuffix}`) },
      category: "material", kind: refined ? "refined" : "raw", tags: ["material", m.category], belt: false,
      value: Math.max(1, Math.round(4 * Math.pow(m.tier, 1.5) * factor)), weight: 1, size: [1, 1],
      beeld: beeldVan(icon, m.tint, 2),
    };
  }
  const b = L.bases[item.base];
  if (!b) throw new Error(`unknown loot ${item.base}`);
  const woordEn = b.graded ? L.grades[b.graded][g] ?? "" : "";
  const woordNl = b.graded ? L.grades.nl[b.graded][g]?.[b.nlHet ? 0 : 1] ?? "" : "";
  return {
    name: { en: netjes(b.name.replace("{g}", woordEn)), nl: netjes(b.nl.replace("{g}", woordNl)) },
    category: b.category, kind: b.kind, tags: b.tags ?? [], belt: !!b.belt,
    value: Math.round(b.value * (b.graded ? L.grades.value[g] ?? 1 : 1)),
    weight: b.weight, size: b.size, use: b.use,
    beeld: beeldVan(b.icon, b.tint, g + 1),
  };
}

// ---------- validation ----------

export function validateLoot(L: LootLibrary = standardLoot): string[] {
  const e: string[] = [];
  const n = L.grades.value.length;
  for (const [id, b] of Object.entries(L.bases)) {
    if (!LOOT_CATEGORIES.includes(b.category)) e.push(`${id}: unknown category ${b.category}`);
    if (b.graded && (!b.name.includes("{g}") || !b.nl.includes("{g}"))) e.push(`${id}: graded but no {g} in its names`);
    if (!b.graded && (b.name.includes("{g}") || b.nl.includes("{g}"))) e.push(`${id}: {g} without grades`);
    const u = b.use;
    if (u && "amount" in u && b.graded && u.amount.length !== n) e.push(`${id}: needs ${n} amounts, one per grade`);
  }
  for (const k of ["potion", "cut"] as const) if (L.grades[k].length !== n || L.grades.nl[k].length !== n) e.push(`grades ${k}: needs ${n} words`);
  // parts are keyed by bestiary trait; a part whose trait no species has yet simply never drops (no error)
  const traits = standardBestiary.traits;
  for (const [id, x] of Object.entries(L.essences)) if (x.trait && !traits[x.trait]) e.push(`essence ${id}: unknown trait ${x.trait}`);
  for (const id of Object.keys(L.materials.nouns)) if (!standardArmory.materials[id]) e.push(`material ${id}: not an armory material`);
  for (const id of Object.keys(standardArmory.materials)) if (!L.materials.nouns[id]) e.push(`material ${id}: no Dutch noun`);
  return e;
}

// ---------- what a species leaves ----------

/** the essence a species leaves: a trait-based one wins over the domain one */
export function essenceOf(s: Species, L: LootLibrary = standardLoot): string | undefined {
  const t = s.traits ?? [];
  const byTrait = Object.entries(L.essences).find(([, e]) => e.trait && t.includes(e.trait));
  if (byTrait) return byTrait[0];
  return Object.entries(L.essences).find(([, e]) => e.domain && e.domain === s.taxonomy?.domain)?.[0];
}

/** the monster parts a species can leave (its traits that have a part) */
export const partsOf = (s: Species, L: LootLibrary = standardLoot) => (s.traits ?? []).filter((t) => L.parts[t]);

/** every loot item there is: each base at each grade, each material form, each part of each species, each essence */
export function allLootItems(L: LootLibrary = standardLoot): LootItem[] {
  const uit: LootItem[] = [];
  for (const [id, b] of Object.entries(L.bases)) {
    if (b.graded) for (let g = 0; g < L.grades.value.length; g++) uit.push({ base: id, grade: g });
    else uit.push({ base: id });
  }
  for (const id of Object.keys(standardArmory.materials)) {
    if (!L.materials.noRaw.includes(id)) uit.push({ base: "material:raw", material: id });
    uit.push({ base: "material:refined", material: id });
  }
  for (const [sp, s] of Object.entries(standardBestiary.species)) for (const t of partsOf(s, L)) uit.push({ base: `part:${t}`, species: sp });
  for (const id of Object.keys(L.essences)) uit.push({ base: `essence:${id}` });
  return uit;
}

// ---------- adapter: Heldenbord item (§8) ----------

export interface HeldenbordLoot {
  id: string;
  voorwerp: VoorwerpDef;
  effect?: { id: string; def: EffectDef };
  /** what this item would do but Heldenbord has no rule for yet (Dutch) */
  notYet: string[];
  info: LootInfo;
}

export function lootId(item: LootItem): string {
  return [item.base.replace(":", "-"), item.grade, item.material, item.species].filter((x) => x != null && x !== "").join("-");
}

const STAT: Record<string, { stat: Mod["stat"]; nl: string }> = {
  strength: { stat: "kracht", nl: "kracht" }, speed: { stat: "snelheid", nl: "snelheid" }, defence: { stat: "verdediging", nl: "verdediging" },
};
const NIET: Record<string, string> = {
  fire: "bescherming tegen vuur", frost: "bescherming tegen vorst", invisibility: "onzichtbaar", light: "licht", escape: "ontsnappen", smoke: "rookwolk",
};

/** a Heldenbord item for any loot item. Placeholder rules; minor healing = today's "Kleine helende drank". */
export function lootToHeldenbord(item: LootItem, ctx: LootContext = {}): HeldenbordLoot {
  const info = describeLoot(item, ctx);
  const id = lootId(item);
  const g = item.grade ?? 0;
  const v: VoorwerpDef = {
    naam: info.name.nl, beeld: info.beeld, prijs: Math.max(0, Math.round(info.value / 2)), tekst: "",
  };
  if (info.size[0] !== 1 || info.size[1] !== 1) v.vorm = info.size;
  if (info.belt) v.drank = true;
  const notYet: string[] = [];
  let effect: HeldenbordLoot["effect"];
  const u = info.use;
  const n = (a: number[]) => a[Math.min(g, a.length - 1)]!;
  const op = (target?: string): "zelf" | "vriend" => (target === "friend" ? "vriend" : "zelf");
  const gebruik = (doel: Doel, stappen: Stap[], afstand?: boolean) => {
    v.gebruik = { doel, stappen, ...(afstand ? { afstand: true } : {}) };
  };
  if (!u) {
    v.tekst = info.category === "key" ? "verhaalvoorwerp" : info.value > 0 ? `waard ${info.value} goud` : "niets waard, wel leuk";
  } else if (u.type === "heal") {
    const bron = u.resource === "health" ? "leven" : "mana";
    gebruik(op(u.target), [{ soort: "herstel", bron, n: n(u.amount) }]);
    v.tekst = `+${n(u.amount)} ${bron}`;
  } else if (u.type === "buff") {
    const s = STAT[u.stat]!;
    const eid = `loot_${id}`;
    effect = { id: eid, def: { naam: info.name.nl, beeld: info.beeld, duur: u.rounds, mods: [{ stat: s.stat, op: "add", v: n(u.amount) }] } };
    gebruik(op(u.target), [{ soort: "effect", fx: eid }]);
    v.tekst = `+${n(u.amount)} ${s.nl}, ${u.rounds} rondes`;
  } else if (u.type === "cure") {
    gebruik("zelf", [{ soort: "weghalen", toestand: "vergiftigd" }]);
    v.tekst = "haalt vergif weg";
  } else if (u.type === "damage") {
    gebruik("ieder", [{ soort: "schade", n: n(u.amount) }], u.ranged);
    v.tekst = `${n(u.amount)} schade${u.ranged ? ", op afstand" : ""}`;
  } else if (u.type === "freeze") {
    gebruik("ieder", [{ soort: "effect", fx: "ijs" }], u.ranged);
    v.tekst = "bevriest een doelwit";
  } else if (u.type === "poison") {
    gebruik("ieder", [{ soort: "effect", fx: "gif" }], u.ranged);
    v.tekst = "vergiftigt een doelwit";
  } else {
    const wat = u.type === "resist" ? NIET[u.element] ?? u.element : NIET[u.what] ?? u.what;
    notYet.push(wat);
    v.tekst = `${wat} (nog zonder regel)`;
  }
  return { id, voorwerp: v, effect, notYet, info };
}

/** add a Heldenbord loot item (and its effect) to a content set; returns the item id */
export function addLootToContent(c: Content, hb: HeldenbordLoot): string {
  c.voorwerpen[hb.id] = hb.voorwerp;
  if (hb.effect) c.effecten[hb.effect.id] = hb.effect.def;
  return hb.id;
}
