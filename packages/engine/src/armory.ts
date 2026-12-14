/**
 * The Universal Armory — see docs/armory.md.
 *
 * A ruleset-neutral catalogue of weapons and armour on six independent axes
 * (type, material, quality, enchantments, rarity; class follows from type),
 * with derived numbers, a naming system, a seeded generator, armour sets,
 * and an adapter to a Heldenbord item (VoorwerpDef + its worn effect).
 * The catalogue is English; Dutch names come from names-nl.json.
 */
import type { BeeldVariant, Content, EffectDef, Mod, Slot, StatKey, VoorwerpDef } from "./model.ts";
import typesData from "../content/armory/types.json" with { type: "json" };
import materialsData from "../content/armory/materials.json" with { type: "json" };
import qualitiesData from "../content/armory/qualities.json" with { type: "json" };
import raritiesData from "../content/armory/rarities.json" with { type: "json" };
import enchantmentsData from "../content/armory/enchantments.json" with { type: "json" };
import suffixesData from "../content/armory/suffixes.json" with { type: "json" };
import legendaryData from "../content/armory/legendary.json" with { type: "json" };
import setsData from "../content/armory/sets.json" with { type: "json" };
import namesNlData from "../content/armory/names-nl.json" with { type: "json" };
import iconVariantsData from "../content/armory/icon-variants.json" with { type: "json" };

// ---------- vocabulary ----------

export const MATERIAL_CATEGORIES = ["metal", "wood", "hide", "cloth", "bone", "crystal", "exotic"] as const;
export type MaterialCategory = (typeof MATERIAL_CATEGORIES)[number];
export const WEAPON_FAMILIES = ["blade", "axe", "blunt", "polearm", "ranged", "thrown", "arcane", "natural"] as const;
export const ARMOUR_FAMILIES = ["armour", "shield", "cloak", "jewellery", "natural"] as const;
export const WEAPON_CLASSES = ["one-handed", "two-handed", "dual-wield", "ranged", "thrown", "focus", "natural"] as const;
/** ordered from lightest to heaviest; jewellery and natural stand apart */
export const ARMOUR_CLASSES = ["clothing", "light", "medium", "heavy", "jewellery", "natural"] as const;
export type ArmourClass = (typeof ARMOUR_CLASSES)[number];
export const ARMOUR_SLOTS = ["head", "torso", "hands", "legs", "feet", "shield", "cloak", "ring", "amulet"] as const;
export type ArmourSlot = (typeof ARMOUR_SLOTS)[number];
export const ENCHANT_CATEGORIES = ["element", "body", "mind", "soul", "utility"] as const;

export interface WeaponType {
  name: string;
  kind: "weapon";
  family: (typeof WEAPON_FAMILIES)[number];
  classes: (typeof WEAPON_CLASSES)[number][];
  accepts: MaterialCategory[];
  /** base damage (iron, common quality) */
  damage: number;
  /** swings per base time: 0.5 slow … 1.5 fast */
  speed: number;
  /** melee reach in metres */
  reach: number;
  /** ranged / thrown range in metres */
  range?: number;
  weight: number;
  value: number;
  /** size in a backpack grid [width, height] */
  size: [number, number];
  icon: string;
  iconScale?: number;
  iconMirror?: boolean;
  /** claws, fangs…: for creatures, never generated as loot */
  natural?: boolean;
}

export interface ArmourType {
  name: string;
  kind: "armour";
  family: (typeof ARMOUR_FAMILIES)[number];
  slot: ArmourSlot;
  minClass: ArmourClass;
  accepts: MaterialCategory[];
  /** base armour rating (iron, common quality) */
  rating: number;
  weight: number;
  value: number;
  size: [number, number];
  icon: string;
  iconScale?: number;
  natural?: boolean;
}

export type ItemType = WeaponType | ArmourType;

export interface Material {
  name: string;
  category: MaterialCategory;
  /** multiplies damage and armour rating */
  power: number;
  weight: number;
  durability: number;
  /** multiplies the enchantment budget */
  affinity: number;
  /** 1 common … 6 mythical */
  tier: number;
  armourClass: ArmourClass;
  /** relative chance in the generator */
  frequency: number;
  /** Heldenbord image tint (docs/graphics.md §3) */
  tint?: string;
  /** own Heldenbord icon per base icon (a bone sword looks different, not just recoloured); replaces the tint */
  icons?: Record<string, string>;
  /** built-in property, not an enchantment */
  special?: string;
}

export interface Quality { name: string; multiplier: number; durability: number; value: number; weight: number; frequency: number }

export interface Rarity {
  name: string;
  maxEnchantments: number;
  budget: number;
  /** chance that a generated item of this rarity is enchanted at all */
  enchantChance: number;
  frequency: number;
  naming: "standard" | "enchanted" | "unique";
  /** false: only hand-made (legendary, artifact) */
  generated: boolean;
}

export interface HeldenbordMod { stat: StatKey; op: "add" | "reduce"; perPower: number }
export interface Enchantment {
  name: string;
  on: "weapon" | "armour" | "both";
  category: (typeof ENCHANT_CATEGORIES)[number];
  maxPower: number;
  /** name roots for enchanted names (§7.2) */
  roots: string[];
  text: string;
  /** damage type, shared with the bestiary */
  element?: "fire" | "frost" | "shock" | "poison" | "magic";
  /** sign drawn on the item image */
  icon?: string;
  /** what it does under Heldenbord's rules; absent = not yet (docs/armory.md §12) */
  heldenbord?: { mods?: HeldenbordMod[]; damagePerPower?: number };
}

export interface ItemEnchantment { id: string; power: number }

/** an item stores only its choices; everything else is derived */
export interface Item {
  kind: "weapon" | "armour";
  type: string;
  material: string;
  quality: string;
  enchantments: ItemEnchantment[];
  rarity: string;
  /** legendary: fixed proper name (its identity) */
  name?: string | null;
  nl?: string;
  legend?: string;
  legendNl?: string;
  /** legendary: override derived numbers */
  override?: Partial<Pick<Derived, "damage" | "rating" | "weight" | "value">>;
}

export interface SetPiece { item?: string; slot?: ArmourSlot | "weapon"; match?: { material?: string; enchantment?: string; type?: string } }
export interface SetBonus { enchantment: string; power: number; text?: string }
export interface ArmorySet { name: string; nl: string; pieces: SetPiece[]; bonuses: Record<string, SetBonus[]> }

export interface Armory {
  types: Record<string, ItemType>;
  materials: Record<string, Material>;
  qualities: Record<string, Quality>;
  rarities: Record<string, Rarity>;
  enchantments: Record<string, Enchantment>;
  suffixes: Record<string, string[]>;
  legendary: Record<string, Item>;
  sets: Record<string, ArmorySet>;
  nl: NamesNl;
  /** Heldenbord icon per base icon and rarity (content/armory/icon-variants.json) */
  iconVariants?: IconVariants;
}

export interface IconVariants { rarityOrder: string[]; icons: Record<string, string[]> }

export interface NamesNl {
  types: Record<string, [string, "de" | "het"]>;
  materials: Record<string, string>;
  qualities: Record<string, [string, string]>;
  enchantments: Record<string, string>;
  roots: Record<string, string>;
  suffixes: Record<string, string>;
  classes: Record<string, string>;
  rarities: Record<string, string>;
  of: string;
  and: string;
}

export const standardArmory: Armory = {
  types: typesData as unknown as Record<string, ItemType>,
  materials: materialsData as unknown as Record<string, Material>,
  qualities: qualitiesData as Record<string, Quality>,
  rarities: raritiesData as Record<string, Rarity>,
  enchantments: enchantmentsData as unknown as Record<string, Enchantment>,
  suffixes: suffixesData as Record<string, string[]>,
  legendary: legendaryData as unknown as Record<string, Item>,
  sets: setsData as unknown as Record<string, ArmorySet>,
  nl: namesNlData as unknown as NamesNl,
  iconVariants: iconVariantsData as unknown as IconVariants,
};

// ---------- validation ----------

/** is this combination allowed? returns the reasons it is not (empty = valid) */
export function validateItem(item: Item, A: Armory = standardArmory): string[] {
  const e: string[] = [];
  const t = A.types[item.type], m = A.materials[item.material], r = A.rarities[item.rarity];
  if (!t) e.push(`unknown type ${item.type}`);
  if (!m) e.push(`unknown material ${item.material}`);
  if (!A.qualities[item.quality]) e.push(`unknown quality ${item.quality}`);
  if (!r) e.push(`unknown rarity ${item.rarity}`);
  if (!t || !m || !r) return e;
  if (t.kind !== item.kind) e.push(`${item.type} is not a ${item.kind}`);
  if (!t.accepts.includes(m.category)) e.push(`${t.name} cannot be made of ${m.name} (${m.category})`);
  if (item.enchantments.length > r.maxEnchantments) e.push(`${r.name} carries at most ${r.maxEnchantments} enchantment(s)`);
  const seen = new Set<string>();
  for (const x of item.enchantments) {
    const en = A.enchantments[x.id];
    if (!en) { e.push(`unknown enchantment ${x.id}`); continue; }
    if (seen.has(x.id)) e.push(`${en.name} twice`);
    seen.add(x.id);
    if (en.on !== "both" && en.on !== item.kind) e.push(`${en.name} does not go on a ${item.kind}`);
    if (x.power < 1 || x.power > en.maxPower) e.push(`${en.name} power ${x.power} outside 1–${en.maxPower}`);
  }
  const used = item.enchantments.reduce((n, x) => n + x.power, 0);
  const budget = budgetOf(item, A);
  if (used > budget) e.push(`enchantments need ${used}, budget is ${budget}`);
  if (r.naming === "unique" && !item.name) e.push(`${r.name} items need a proper name`);
  return e;
}

/** enchantment budget = rarity budget × material affinity (docs/armory.md §3.5) */
export function budgetOf(item: Pick<Item, "rarity" | "material">, A: Armory = standardArmory): number {
  const r = A.rarities[item.rarity], m = A.materials[item.material];
  if (!r || !m || r.budget === 0) return 0;
  return Math.max(1, Math.round(r.budget * m.affinity));
}

/** checks the whole catalogue: every reference resolves, every legendary item and set is valid */
export function validateArmory(A: Armory = standardArmory): string[] {
  const e: string[] = [];
  for (const [id, t] of Object.entries(A.types)) {
    if (!A.nl.types[id]) e.push(`type ${id}: no Dutch name`);
    if (t.accepts.length === 0) e.push(`type ${id}: accepts no material`);
    if (!t.accepts.some((c) => Object.values(A.materials).some((m) => m.category === c))) e.push(`type ${id}: no material fits`);
    const fam = t.kind === "weapon" ? t.family : t.family === "natural" ? "natural" : t.family;
    if (!A.suffixes[fam]) e.push(`type ${id}: no name suffixes for family ${fam}`);
  }
  for (const id of Object.keys(A.materials)) if (!A.nl.materials[id]) e.push(`material ${id}: no Dutch name`);
  for (const [id, en] of Object.entries(A.enchantments)) {
    if (!A.nl.enchantments[id]) e.push(`enchantment ${id}: no Dutch name`);
    for (const r of en.roots) if (!A.nl.roots[r]) e.push(`root ${r}: no Dutch name`);
  }
  for (const list of Object.values(A.suffixes)) for (const s of list) if (!A.nl.suffixes[s]) e.push(`suffix ${s}: no Dutch name`);
  for (const [id, it] of Object.entries(A.legendary)) for (const x of validateItem(it, A)) e.push(`legendary ${id}: ${x}`);
  for (const [id, s] of Object.entries(A.sets)) {
    for (const p of s.pieces) {
      if (p.item && !A.legendary[p.item]) e.push(`set ${id}: unknown item ${p.item}`);
      if (p.match?.material && !A.materials[p.match.material]) e.push(`set ${id}: unknown material ${p.match.material}`);
      if (p.match?.enchantment && !A.enchantments[p.match.enchantment]) e.push(`set ${id}: unknown enchantment ${p.match.enchantment}`);
    }
    for (const list of Object.values(s.bonuses)) for (const b of list) if (!A.enchantments[b.enchantment]) e.push(`set ${id}: unknown bonus ${b.enchantment}`);
  }
  return e;
}

// ---------- derived numbers ----------

export interface Derived {
  /** weapon classes, or the one armour class */
  classes: string[];
  slot: ArmourSlot | "weapon";
  damage?: number;
  speed?: number;
  reach?: number;
  range?: number;
  rating?: number;
  weight: number;
  durability: number;
  value: number;
  budget: number;
  used: number;
}

const r1 = (x: number) => Math.round(x * 10) / 10;
const rank = (c: ArmourClass) => ARMOUR_CLASSES.indexOf(c);

/** armour class = the heavier of the type's minimum class and the material's class (§3.4) */
export function armourClassOf(t: ArmourType, m: Material): ArmourClass {
  if (t.minClass === "jewellery" || t.minClass === "natural") return t.minClass;
  const mc = m.armourClass === "jewellery" || m.armourClass === "natural" ? "clothing" : m.armourClass;
  return rank(mc) > rank(t.minClass) ? mc : t.minClass;
}

export function deriveItem(item: Item, A: Armory = standardArmory): Derived {
  const t = A.types[item.type]!, m = A.materials[item.material]!, q = A.qualities[item.quality]!;
  const used = item.enchantments.reduce((n, x) => n + x.power, 0);
  const power = item.enchantments.reduce((n, x) => n + x.power, 0);
  const rarityFactor = 1 + 0.6 * power;
  const d: Derived = {
    classes: [],
    slot: t.kind === "weapon" ? "weapon" : t.slot,
    weight: r1(t.weight * m.weight * q.weight),
    durability: Math.round(100 * m.durability * q.durability),
    value: Math.round(t.value * m.power * m.power * q.value * rarityFactor),
    budget: budgetOf(item, A),
    used,
  };
  if (t.kind === "weapon") {
    d.classes = [...t.classes];
    d.damage = r1(t.damage * m.power * q.multiplier);
    d.speed = t.speed;
    d.reach = t.reach;
    if (t.range) d.range = t.range;
  } else {
    d.classes = [armourClassOf(t, m)];
    d.rating = r1(t.rating * m.power * q.multiplier);
  }
  if (item.override) Object.assign(d, item.override);
  return d;
}

// ---------- naming (§7) ----------

export interface ItemName {
  en: string;
  nl: string;
  tier: "standard" | "enchanted" | "legendary";
  /** the descriptive part ("Steel Longsword of Fire"), also for enchanted and legendary items */
  description: { en: string; nl: string };
}

/** small stable string hash: the same item always gets the same name */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
/** first letter capital; Dutch "ij" counts as one letter (IJzeren) */
const hoofd = (s: string) => (/^ij/i.test(s) ? "IJ" + s.slice(2) : s.charAt(0).toUpperCase() + s.slice(1));

/** strongest enchantment first; ties keep their order */
const sterkste = (item: Item) => [...item.enchantments].sort((a, b) => b.power - a.power);

function nameFamily(t: ItemType): string {
  return t.family;
}

export function nameItem(item: Item, A: Armory = standardArmory): ItemName {
  const t = A.types[item.type]!;
  const q = A.qualities[item.quality]!;
  const [typeNl, lidwoord] = A.nl.types[item.type] ?? [t.name.toLowerCase(), "de"];
  const qNl = A.nl.qualities[item.quality] ?? ["", ""];
  const qualEn = item.quality === "common" ? "" : `${q.name} `;
  const qualNl = qNl[lidwoord === "het" ? 0 : 1];
  const baseEn = `${qualEn}${A.materials[item.material]!.name} ${t.name}`;
  const baseNl = hoofd([qualNl, A.nl.materials[item.material] ?? item.material, typeNl].filter(Boolean).join(" "));
  const ench = sterkste(item);
  const ofEn = ench.length ? ` of ${ench.map((x) => A.enchantments[x.id]!.name).join(" and ")}` : "";
  const ofNl = ench.length ? ` ${A.nl.of} ${ench.map((x) => A.nl.enchantments[x.id]).join(` ${A.nl.and} `)}` : "";
  const description = { en: baseEn + ofEn, nl: baseNl + ofNl };

  const naming = A.rarities[item.rarity]?.naming ?? "standard";
  if (item.name) return { en: item.name, nl: item.nl ?? item.name, tier: "legendary", description };
  if (naming === "standard" || ench.length === 0) return { en: description.en, nl: description.nl, tier: "standard", description };

  const top = A.enchantments[ench[0]!.id]!;
  const h = hash(`${item.type}|${item.material}|${item.quality}|${ench.map((x) => x.id + x.power).join(",")}`);
  const root = top.roots[h % top.roots.length]!;
  const list = A.suffixes[nameFamily(t)] ?? ["brand"];
  const suf = list[(h >>> 8) % list.length]!;
  return {
    en: root + suf,
    nl: (A.nl.roots[root] ?? root) + (A.nl.suffixes[suf] ?? suf),
    tier: "enchanted",
    description,
  };
}

// ---------- generator (§6) ----------

export interface GenerateOptions {
  kind?: "weapon" | "armour";
  /** fix the rarity; legendary/artifact come from the hand-made list */
  rarity?: string;
  family?: string;
  slot?: ArmourSlot | "weapon";
  type?: string;
  material?: string;
  minTier?: number;
  maxTier?: number;
  /** allow claws, hides… (for creatures) */
  natural?: boolean;
  seed: number;
}

/** mulberry32, same as the engine's generator, but on its own state */
function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function kies<T>(r: () => number, lijst: [T, number][]): T | undefined {
  const tot = lijst.reduce((n, [, w]) => n + w, 0);
  if (tot <= 0) return undefined;
  let x = r() * tot;
  for (const [v, w] of lijst) { x -= w; if (x < 0) return v; }
  return lijst[lijst.length - 1]![0];
}

/** a new random item; the same seed gives the same item. null when nothing fits the options */
export function generateItem(opt: GenerateOptions, A: Armory = standardArmory): Item | null {
  const r = rng(opt.seed);
  // rarity
  const rarity = opt.rarity ?? kies(r, Object.entries(A.rarities).filter(([, x]) => x.generated).map(([k, x]) => [k, x.frequency]))!;
  const rar = A.rarities[rarity];
  if (!rar) return null;
  if (!rar.generated) {
    const pool = Object.entries(A.legendary).filter(([, it]) => it.rarity === rarity && (!opt.kind || it.kind === opt.kind));
    const pick = kies(r, pool.map(([, it]) => [it, 1]));
    return pick ? (JSON.parse(JSON.stringify(pick)) as Item) : null;
  }
  // type
  const types = Object.entries(A.types).filter(([k, t]) =>
    (!opt.type || k === opt.type) && (!opt.kind || t.kind === opt.kind) && (!opt.family || t.family === opt.family) &&
    (!opt.slot || (t.kind === "weapon" ? opt.slot === "weapon" : t.slot === opt.slot)) && (opt.natural || !t.natural));
  const type = kies(r, types.map(([k]) => [k, 1]));
  if (!type) return null;
  const t = A.types[type]!;
  // material: accepted, within tiers; rarer items lean to higher tiers
  const lean = { common: 0, uncommon: 0.5, rare: 1, epic: 2 }[rarity] ?? 0;
  const mats = Object.entries(A.materials).filter(([k, m]) =>
    (!opt.material || k === opt.material) && t.accepts.includes(m.category) &&
    m.tier >= (opt.minTier ?? 1) && m.tier <= (opt.maxTier ?? 99));
  const material = kies(r, mats.map(([k, m]) => [k, m.frequency * Math.pow(1 + m.tier, lean)]));
  if (!material) return null;
  // quality
  const quality = kies(r, Object.entries(A.qualities).map(([k, q]) => [k, q.frequency]))!;
  const item: Item = { kind: t.kind, type, material, quality, enchantments: [], rarity };
  // enchantments: fill the budget
  if (r() < rar.enchantChance) {
    let rest = budgetOf(item, A);
    const fits = Object.keys(A.enchantments).filter((k) => {
      const on = A.enchantments[k]!.on;
      return on === "both" || on === t.kind;
    });
    const wanted = rarity === "common" ? 1 : 1 + Math.floor(r() * rar.maxEnchantments);
    for (let i = 0; i < wanted && rest > 0; i++) {
      const free = fits.filter((k) => !item.enchantments.some((x) => x.id === k));
      const id = kies(r, free.map((k) => [k, 1]));
      if (!id) break;
      const left = wanted - i;
      const max = Math.min(A.enchantments[id]!.maxPower, rest - (left - 1));
      if (max < 1) break;
      const power = rarity === "common" ? 1 : Math.max(1, Math.ceil(max * (0.5 + r() * 0.5)));
      item.enchantments.push({ id, power });
      rest -= power;
    }
  }
  return item;
}

// ---------- sets (§8) ----------

export interface ActiveSet { id: string; set: ArmorySet; count: number; bonuses: SetBonus[] }

function matches(item: Item, p: SetPiece, A: Armory, legendaryId?: string): boolean {
  if (p.item) return legendaryId === p.item;
  const t = A.types[item.type];
  if (!t) return false;
  const slot = t.kind === "weapon" ? "weapon" : t.slot;
  if (p.slot && p.slot !== slot) return false;
  const mt = p.match ?? {};
  if (mt.material && item.material !== mt.material) return false;
  if (mt.type && item.type !== mt.type) return false;
  if (mt.enchantment && !item.enchantments.some((x) => x.id === mt.enchantment)) return false;
  return true;
}

/** which sets does this worn equipment complete, and which bonuses are active? Each item counts for one piece. */
export function setBonuses(worn: Item[], A: Armory = standardArmory): ActiveSet[] {
  const legId = (it: Item) => Object.entries(A.legendary).find(([, l]) => l === it || (it.name && l.name === it.name))?.[0];
  const uit: ActiveSet[] = [];
  for (const [id, set] of Object.entries(A.sets)) {
    const gebruikt = new Set<number>();
    let count = 0;
    for (const p of set.pieces) {
      const i = worn.findIndex((it, n) => !gebruikt.has(n) && matches(it, p, A, legId(it)));
      if (i >= 0) { gebruikt.add(i); count++; }
    }
    const bonuses = Object.entries(set.bonuses).filter(([n]) => count >= Number(n)).flatMap(([, b]) => b);
    if (bonuses.length) uit.push({ id, set, count, bonuses });
  }
  return uit;
}

// ---------- adapter: Heldenbord item (§10) ----------

/** armory slot → Heldenbord slot (docs/armory.md §12: six slots) */
export const HELDENBORD_SLOT: Record<ArmourSlot | "weapon", Slot> = {
  weapon: "wapen", shield: "hand", head: "hoofd", torso: "lichaam", hands: "lichaam", cloak: "lichaam",
  legs: "voeten", feet: "voeten", ring: "sieraad", amulet: "sieraad",
};

export interface HeldenbordItem {
  id: string;
  voorwerp: VoorwerpDef;
  /** the effect while worn (voorwerp.fx points to it); absent when it has none */
  effect?: { id: string; def: EffectDef };
  /** enchantments that do not count under Heldenbord's rules yet (Dutch names) */
  notYet: string[];
  name: ItemName;
}

export function itemId(item: Item): string {
  if (item.name) return item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const q = item.quality === "common" ? [] : [item.quality];
  const e = item.enchantments.map((x) => `${x.id}${x.power}`);
  return [...q, item.material, item.type, ...e].join("-");
}

/** a Heldenbord item record (and its worn effect) for any armory item. Placeholder formulas, tuned to the existing items. */
export function itemToHeldenbord(item: Item, A: Armory = standardArmory): HeldenbordItem {
  const t = A.types[item.type]!;
  const m = A.materials[item.material]!;
  const d = deriveItem(item, A);
  const name = nameItem(item, A);
  const id = itemId(item);
  const mods: Mod[] = [];
  const notYet: string[] = [];
  const delen: string[] = [];
  let extraSchade = 0;
  for (const x of sterkste(item)) {
    const en = A.enchantments[x.id]!;
    const hb = en.heldenbord;
    if (!hb) { notYet.push(A.nl.enchantments[x.id] ?? en.name); continue; }
    if (hb.damagePerPower) extraSchade += Math.max(1, Math.round(hb.damagePerPower * x.power));
    for (const hm of hb.mods ?? []) {
      const v = hm.op === "reduce" ? Math.round(hm.perPower * x.power * 100) / 100 : Math.max(1, Math.round(hm.perPower * x.power));
      mods.push({ stat: hm.stat, op: hm.op, v });
    }
  }
  const voorwerp: VoorwerpDef = {
    naam: name.nl,
    vorm: t.size,
    slot: HELDENBORD_SLOT[d.slot],
    prijs: Math.max(1, Math.round(d.value / 3)),
    tekst: "",
  };
  // icon: own material icon > rarity variant > base icon with the material tint
  const eigen = m.icons?.[t.icon];
  const IV = A.iconVariants;
  const stap = IV ? IV.rarityOrder.indexOf(item.rarity) : -1;
  const variant = !eigen && stap > 0 ? IV!.icons[t.icon]?.[stap] : undefined;
  const beeld: BeeldVariant = { van: `icoon/${eigen ?? variant ?? t.icon}` };
  if (m.tint && !eigen && !variant) beeld.tint = m.tint;
  if (t.iconScale) beeld.maat = t.iconScale;
  if (t.kind === "weapon" && t.iconMirror) beeld.spiegel = true;
  const teken = item.enchantments.length ? A.enchantments[sterkste(item)[0]!.id]!.icon : undefined;
  if (teken) beeld.teken = `icoon/${teken}`;
  voorwerp.beeld = beeld;

  if (t.kind === "weapon") {
    voorwerp.schade = Math.max(1, Math.round((d.damage ?? 0) / 5)) + extraSchade;
    const sn = Math.max(-3, Math.min(3, Math.round(((d.speed ?? 1) - 1) * 4)));
    if (sn) voorwerp.snelheid = sn;
    const afstand = t.range && (t.classes.includes("ranged") || t.family === "thrown");
    if (afstand) voorwerp.bereik = Math.max(2, Math.min(6, Math.round(t.range! / 10)));
    delen.push(`${voorwerp.schade} schade, ${afstand ? "op afstand" : "naast je"}`);
    if (sn >= 1) delen.push("snel");
    if (sn <= -1) delen.push("traag");
  } else {
    const def = (d.rating ?? 0) > 0 ? Math.max(1, Math.round(d.rating! / 8)) : 0;
    if (def) mods.unshift({ stat: "verdediging", op: "add", v: def });
    if (d.classes[0] === "heavy") mods.push({ stat: "snelheid", op: "add", v: -1 });
  }
  for (const md of mods) delen.push(modTekst(md));
  for (const n of notYet) delen.push(`${n} (nog zonder regel)`);
  voorwerp.tekst = delen.join(", ") || A.nl.types[item.type]?.[0] || t.name;

  let effect: HeldenbordItem["effect"];
  if (mods.length) {
    const eid = `arm_${id}`;
    effect = { id: eid, def: { naam: name.nl, verborgen: true, mods: samenvoegen(mods) } };
    voorwerp.fx = eid;
  }
  return { id, voorwerp, effect, notYet, name };
}

const STAT_NL: Record<string, string> = {
  verdediging: "verdediging", leven: "leven", mana: "mana", snelheid: "snelheid", aanvalssnelheid: "aanvalssnelheid", kracht: "kracht",
};
function modTekst(md: Mod): string {
  if (md.op === "reduce") return `${Math.round(md.v * 100)}% minder schade`;
  return `${md.v > 0 ? "+" : ""}${md.v} ${STAT_NL[md.stat] ?? md.stat}`;
}
function samenvoegen(mods: Mod[]): Mod[] {
  const uit: Mod[] = [];
  for (const md of mods) {
    const o = uit.find((x) => x.stat === md.stat && x.op === md.op && md.op === "add");
    if (o) o.v += md.v;
    else uit.push({ ...md });
  }
  return uit;
}

/** add a Heldenbord item (and its effect) to a content set; returns the item id */
export function addToContent(c: Content, hb: HeldenbordItem): string {
  c.voorwerpen[hb.id] = hb.voorwerp;
  if (hb.effect) c.effecten[hb.effect.id] = hb.effect.def;
  return hb.id;
}
