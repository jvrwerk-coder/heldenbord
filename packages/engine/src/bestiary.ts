/**
 * The Universal Bestiary — see docs/bestiary.md.
 *
 * A ruleset-neutral catalogue of fictional species on an Elder Scrolls scale
 * (attributes 0–100, creatures up to 200; health/magicka/fatigue; resistances in %),
 * plus a hybrid builder and an adapter to a Heldenbord monster (WezenDef).
 * The catalogue is English; the adapter output uses the engine's Dutch names.
 */
import type { Content, WezenDef } from "./model.ts";
import speciesData from "../content/bestiary/species.json" with { type: "json" };
import traitsData from "../content/bestiary/traits.json" with { type: "json" };
import namesNl from "../content/bestiary/names-nl.json" with { type: "json" };
import attacksNl from "../content/bestiary/attacks-nl.json" with { type: "json" };

// ---------- types ----------

export const ATTRIBUTES = ["str", "int", "wil", "agi", "spd", "end", "per", "lck"] as const;
export type Attribute = (typeof ATTRIBUTES)[number];
export type Attributes = Record<Attribute, number>;

export const DAMAGE_TYPES = ["fire", "frost", "shock", "poison", "disease", "magic", "physical"] as const;
export type DamageType = (typeof DAMAGE_TYPES)[number];
export type Resistances = Partial<Record<DamageType, number>>;

export const SIZES = ["tiny", "small", "medium", "large", "huge", "gargantuan"] as const;
export type Size = (typeof SIZES)[number];
/** health fallback multiplier per size (docs/bestiary.md §3.4) */
export const SIZE_FACTOR: Record<Size, number> = { tiny: 0.25, small: 0.6, medium: 1, large: 2, huge: 4, gargantuan: 8 };

export const MINDS = ["mindless", "bestial", "dim", "sentient", "brilliant"] as const;
export const SOCIETIES = ["solitary", "pack", "tribal", "civilised", "hive"] as const;
export const TRAIT_CATEGORIES = ["nature", "body", "senses", "ability", "weakness", "mind", "behaviour"] as const;

export interface Trait {
  name: string;
  category: (typeof TRAIT_CATEGORIES)[number];
  /** traits sharing a slot exclude each other */
  slot?: string;
  excludes?: string[];
  description: string;
  resist?: Resistances;
  /** natural armour points */
  armor?: number;
  /** ruleset hooks, e.g. "state:vliegend", "action:vuuradem" */
  hooks?: string[];
}

export interface Attack {
  name: string;
  damage: [number, number];
  type: DamageType;
}

export interface Species {
  name: string;
  taxonomy: { domain: string; order: string; family: string };
  size: Size;
  body: string;
  level: number;
  attributes: Attributes;
  /** stored directly, as for TES creatures; absent ⇒ fallback (healthOf) */
  health?: number;
  magickaMultiplier: number;
  resist: Resistances;
  traits: string[];
  attacks: Attack[];
  habitat?: string[];
  society?: (typeof SOCIETIES)[number];
  mind?: (typeof MINDS)[number];
  description?: string;
  sources?: string[];
  /** other names of creatures merged into this species (docs/bestiary.md §7) */
  aliases?: string[];
  /** set on species made by hybrid() */
  parents?: [string, string];
}

export interface Bestiary {
  species: Record<string, Species>;
  traits: Record<string, Trait>;
}

export const standardBestiary: Bestiary = {
  species: speciesData as unknown as Record<string, Species>,
  traits: traitsData as unknown as Record<string, Trait>,
};

/** Dutch display names for the Heldenbord interface (the catalogue itself is English) */
export const bestiaryNamesNl = namesNl as Record<string, string>;
/** Dutch names of attacks (weapon names on the cards) */
export const bestiaryAttacksNl = attacksNl as Record<string, string>;

// ---------- helpers ----------

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const round5 = (x: number) => Math.round(x / 5) * 5;
const avg = (a: Attack) => (a.damage[0] + a.damage[1]) / 2;

// ---------- validation (messages in Dutch, CLAUDE.md §6) ----------

export function validateBestiary(b: Bestiary): string[] {
  const fouten: string[] = [];
  for (const [id, t] of Object.entries(b.traits)) {
    if (!t.name) fouten.push(`Kenmerk "${id}" heeft geen naam.`);
    if (!TRAIT_CATEGORIES.includes(t.category)) fouten.push(`Kenmerk "${id}": onbekende categorie "${t.category}".`);
    for (const x of t.excludes ?? []) if (!b.traits[x]) fouten.push(`Kenmerk "${id}" sluit onbekend kenmerk "${x}" uit.`);
    for (const [d, v] of Object.entries(t.resist ?? {})) {
      if (!DAMAGE_TYPES.includes(d as DamageType)) fouten.push(`Kenmerk "${id}": onbekende schadesoort "${d}".`);
      if (v < -100 || v > 100) fouten.push(`Kenmerk "${id}": weerstand ${d} moet tussen −100 en 100 liggen.`);
    }
  }
  const namen = new Map<string, string>();
  for (const [id, s] of Object.entries(b.species)) {
    for (const n of [s.name, ...(s.aliases ?? [])].map((x) => x.toLowerCase())) {
      const al = namen.get(n);
      if (al && al !== id) fouten.push(`De naam "${n}" hoort bij zowel "${al}" als "${id}".`);
      namen.set(n, id);
    }
  }
  for (const [id, s] of Object.entries(b.species)) {
    const waar = `Soort "${id}"`;
    if (!s.name) fouten.push(`${waar} heeft geen naam.`);
    if (!SIZES.includes(s.size)) fouten.push(`${waar}: onbekende maat "${s.size}".`);
    if (!(s.level >= 1 && s.level <= 50)) fouten.push(`${waar}: level moet tussen 1 en 50 liggen.`);
    for (const a of ATTRIBUTES) {
      const v = s.attributes?.[a];
      if (typeof v !== "number" || v < 0 || v > 200) fouten.push(`${waar}: attribuut ${a} moet een getal van 0 tot 200 zijn.`);
    }
    if (s.health !== undefined && !(s.health >= 1)) fouten.push(`${waar}: health moet minstens 1 zijn.`);
    if (!(s.magickaMultiplier >= 0 && s.magickaMultiplier <= 5)) fouten.push(`${waar}: magickaMultiplier moet tussen 0 en 5 liggen.`);
    for (const [d, v] of Object.entries(s.resist ?? {})) {
      if (!DAMAGE_TYPES.includes(d as DamageType)) fouten.push(`${waar}: onbekende schadesoort "${d}".`);
      if (v < -100 || v > 100) fouten.push(`${waar}: weerstand ${d} moet tussen −100 en 100 liggen.`);
    }
    const slots = new Map<string, string>();
    for (const tid of s.traits) {
      const t = b.traits[tid];
      if (!t) { fouten.push(`${waar}: onbekend kenmerk "${tid}".`); continue; }
      if (t.slot) {
        const al = slots.get(t.slot);
        if (al) fouten.push(`${waar}: "${al}" en "${tid}" zitten allebei op de plek "${t.slot}".`);
        slots.set(t.slot, tid);
      }
      for (const x of t.excludes ?? []) if (s.traits.includes(x)) fouten.push(`${waar}: "${tid}" gaat niet samen met "${x}".`);
    }
    if (!slots.has("nature")) fouten.push(`${waar}: mist een aard (living, undead, construct, elemental of spirit).`);
    if (s.traits.includes("mindless") && s.mind && s.mind !== "mindless") fouten.push(`${waar}: kenmerk mindless past niet bij mind "${s.mind}".`);
    for (const at of s.attacks) {
      if (!DAMAGE_TYPES.includes(at.type)) fouten.push(`${waar}: aanval "${at.name}" heeft onbekende schadesoort "${at.type}".`);
      if (!(at.damage[0] >= 0 && at.damage[1] >= at.damage[0])) fouten.push(`${waar}: aanval "${at.name}" heeft een ongeldig schadebereik.`);
    }
  }
  return fouten;
}

// ---------- derived values ----------

export function traitsOf(s: Species, b: Bestiary = standardBestiary): Trait[] {
  return s.traits.map((id) => b.traits[id]).filter((t): t is Trait => !!t);
}

/** find a species by id, name or alias (case-insensitive) */
export function findSpecies(q: string, b: Bestiary = standardBestiary): [string, Species] | undefined {
  const k = q.trim().toLowerCase();
  return Object.entries(b.species).find(([id, s]) => id === k || s.name.toLowerCase() === k || (s.aliases ?? []).some((a) => a.toLowerCase() === k));
}

/** species' own values + its traits, capped at −100…+100 */
export function resistances(s: Species, b: Bestiary = standardBestiary): Record<DamageType, number> {
  const r = Object.fromEntries(DAMAGE_TYPES.map((d) => [d, s.resist[d] ?? 0])) as Record<DamageType, number>;
  for (const t of traitsOf(s, b)) for (const [d, v] of Object.entries(t.resist ?? {})) r[d as DamageType] += v;
  for (const d of DAMAGE_TYPES) r[d] = clamp(r[d], -100, 100);
  return r;
}

export const armorOf = (s: Species, b: Bestiary = standardBestiary) => traitsOf(s, b).reduce((n, t) => n + (t.armor ?? 0), 0);
export const healthOf = (s: Species) =>
  s.health ?? Math.max(1, Math.round(((s.attributes.str + s.attributes.end) / 2) * SIZE_FACTOR[s.size]));
export const magickaOf = (s: Species) => Math.round(s.attributes.int * s.magickaMultiplier);
export const fatigueOf = (s: Species) => s.attributes.str + s.attributes.wil + s.attributes.agi + s.attributes.end;
export const hooksOf = (s: Species, b: Bestiary = standardBestiary) => [...new Set(traitsOf(s, b).flatMap((t) => t.hooks ?? []))];

// ---------- hybrid builder (docs/bestiary.md §8) ----------

export interface HybridOptions {
  /** share of parent A, 0–1; default 0.5 */
  weight?: number;
  /** take an attribute from one parent instead of blending */
  take?: Partial<Record<Attribute, "a" | "b">>;
  name?: string;
  size?: Size;
  body?: string;
  add?: string[];
  remove?: string[];
  maxTraits?: number;
}

export function hybrid(a: Species, b: Species, best: Bestiary = standardBestiary, opt: HybridOptions = {}): Species {
  const w = clamp(opt.weight ?? 0.5, 0, 1);
  const [dom, sub] = w >= 0.5 ? [a, b] : [b, a];
  const mix = (x: number, y: number) => w * x + (1 - w) * y;

  const attributes = {} as Attributes;
  for (const k of ATTRIBUTES) {
    const pick = opt.take?.[k];
    attributes[k] = pick === "a" ? a.attributes[k] : pick === "b" ? b.attributes[k] : round5(mix(a.attributes[k], b.attributes[k]));
  }

  const size = opt.size ?? dom.size;
  // health: blend the parents, then rescale for a size other than the dominant parent's
  const health = Math.max(1, Math.round(mix(healthOf(a), healthOf(b)) * (SIZE_FACTOR[size] / SIZE_FACTOR[dom.size])));

  // traits: dominant parent first; per slot the first one wins; excludes honoured
  const kandidaten = [...dom.traits, ...sub.traits, ...(opt.add ?? [])].filter((t) => !(opt.remove ?? []).includes(t));
  // explicitly added traits win their slot
  const volgorde = [...(opt.add ?? []), ...kandidaten];
  const traits: string[] = [];
  const slots = new Set<string>();
  for (const id of volgorde) {
    const t = best.traits[id];
    if (!t || traits.includes(id)) continue;
    if (t.slot && slots.has(t.slot)) continue;
    if ((t.excludes ?? []).some((x) => traits.includes(x))) continue;
    if (traits.some((o) => best.traits[o]?.excludes?.includes(id))) continue;
    traits.push(id);
    if (t.slot) slots.add(t.slot);
  }
  const max = opt.maxTraits ?? 8;
  if (traits.length > max) {
    // keep nature, drop from the end
    traits.splice(max);
  }

  const resist: Resistances = {};
  for (const d of DAMAGE_TYPES) {
    const v = Math.round(mix(a.resist[d] ?? 0, b.resist[d] ?? 0));
    if (v !== 0) resist[d] = v;
  }

  const attacks = [...a.attacks, ...b.attacks].sort((x, y) => avg(y) - avg(x)).slice(0, 2);
  const mindless = traits.includes("mindless");

  return {
    name: opt.name ?? `${dom.name}-${sub.name.toLowerCase()}`,
    taxonomy: { domain: dom.taxonomy.domain, order: "hybrid", family: "hybrid" },
    size,
    body: opt.body ?? dom.body,
    level: clamp(Math.round(mix(a.level, b.level)), 1, 50),
    attributes,
    health,
    magickaMultiplier: Math.round(mix(a.magickaMultiplier, b.magickaMultiplier) * 100) / 100,
    resist,
    traits,
    attacks,
    habitat: [...new Set([...(dom.habitat ?? []), ...(sub.habitat ?? [])])],
    society: dom.society,
    mind: mindless ? "mindless" : dom.mind === "mindless" ? sub.mind : dom.mind,
    description: `A cross between ${a.name.toLowerCase()} and ${b.name.toLowerCase()}.`,
    sources: [],
    parents: [a.name, b.name],
  };
}

// ---------- adapter: Heldenbord monster (docs/bestiary.md §9; filler formulas) ----------

export interface HeldenbordMonster {
  def: WezenDef;
  /** engine.md §3.1 attribute bonuses, −1…+5 */
  attributen: { kra: number; beh: number; uit: number; ver: number; wij: number; uis: number };
  /** damage types it is weak to (≤ −50) or resists (≥ 50) */
  zwak: DamageType[];
  bestand: DamageType[];
  /** hooks the ruleset does not support yet */
  kenmerken: string[];
}

const bonus = (x: number) => clamp(Math.round((x - 40) / 12), -1, 5);

export function toHeldenbord(s: Species, b: Bestiary = standardBestiary, content?: Content): HeldenbordMonster {
  const at = s.attributes;
  const r = resistances(s, b);
  const sterkste = [...s.attacks].sort((x, y) => avg(y) - avg(x))[0];
  const hooks = hooksOf(s, b);
  // state:<effect> becomes a permanent effect (aard) when the content knows that effect
  const aard: string[] = [];
  const kenmerken: string[] = [];
  for (const h of hooks) {
    const [soort, naam] = h.split(":");
    if (soort === "state" && naam && content?.effecten[naam]) aard.push(naam);
    else kenmerken.push(h);
  }
  const def: WezenDef = {
    naam: s.name,
    kant: "kwaad",
    basis: {
      leven: clamp(Math.round(0.75 * Math.sqrt(healthOf(s))), 1, 30),
      mana: clamp(Math.round(magickaOf(s) / 5), 0, 60),
      kracht: clamp(Math.round((at.str - 30) / 10), 0, 12),
      verdediging: clamp(Math.round((at.agi - 30) / 15) + armorOf(s, b), 0, 12),
      snelheid: clamp(Math.round(at.spd / 10) + 2, 0, 8),
      aanvalssnelheid: clamp(Math.round((at.agi + at.spd - 60) / 10), -5, 15),
      reductie: clamp(r.physical / 100, 0, 0.9),
    } as WezenDef["basis"],
    wapen: sterkste ? { naam: sterkste.name, schade: clamp(Math.round(avg(sterkste) / 8), 1, 8) } : undefined,
    acties: ["aanval"],
    beloning: { xp: 1 + Math.round(1.5 * s.level), goud: Math.round(s.level * (s.traits.includes("hoarder") ? 5 : 1.5)), voorwerpen: [] },
  };
  if (aard.length) def.aard = aard;
  return {
    def,
    attributen: { kra: bonus(at.str), beh: bonus(at.agi), uit: bonus(at.end), ver: bonus(at.int), wij: bonus(at.wil), uis: bonus(at.per) },
    zwak: DAMAGE_TYPES.filter((d) => r[d] <= -50),
    bestand: DAMAGE_TYPES.filter((d) => r[d] >= 50),
    kenmerken,
  };
}

// ---------- image prompt (for a free text-to-image generator) ----------

/** one shared art style, so every card looks like part of the same deck (Nevel / MM7-grimoire) */
export const ART_STYLE =
  "fantasy bestiary illustration, ink and muted watercolour on aged parchment, full body, plain background, " +
  "single creature, three-quarter view, family-friendly, no text, no gore";

export function imagePrompt(s: Species, b: Bestiary = standardBestiary): string {
  const looks = traitsOf(s, b)
    .filter((t) => t.category === "body")
    .map((t) => t.name.toLowerCase());
  const wat = s.size === "medium" ? s.name.toLowerCase() : `${s.size} ${s.name.toLowerCase()}`;
  const beschrijving = (s.description ?? "").replace(/\.\s*$/, "");
  return [wat, beschrijving, looks.length ? `features: ${looks.join(", ")}` : "", ART_STYLE].filter(Boolean).join(". ");
}
