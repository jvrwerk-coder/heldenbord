/**
 * Het woordenboek van de engine. Alles hier is gewone data (JSON-baar):
 * content (wat er in het spel bestaat) en toestand (hoe het spel er nu voor staat).
 * Code-namen zijn Engels; veldnamen in content en toestand zijn Nederlands,
 * omdat spelers die zelf invullen.
 */

// ---------- waarden ----------
export const STAT_KEYS = ["max", "kracht", "verdediging", "snelheid", "reductie"] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type Stats = Record<StatKey, number>;

/** set vervangt · add telt op · mul +x% (per groep optellen, groepen vermenigvuldigen) · reduce op restant */
export type ModOp = "set" | "add" | "mul" | "reduce";
export interface Mod {
  stat: StatKey;
  op: ModOp;
  v: number;
  /** alleen bij mul: binnen dezelfde groep tellen de procenten op */
  groep?: string;
}

// ---------- beelden (gedeeld en hergebruikt, zie content/beelden.json) ----------
/** Verwijzing naar een basisbeeld, met een variant zodat één beeld op veel plekken past. */
export type BeeldRef = string | { id: string; tint?: string; spiegel?: boolean };

// ---------- effecten ----------
/** ververs: zelfde effect + bron → alleen de duur begint opnieuw · stapel: komt er nog een bij · negeer: bestaande blijft */
export type StackRule = "ververs" | "stapel" | "negeer";
export interface EffectDef {
  naam: string;
  /** in rondes; zonder duur blijft het effect tot het wordt weggehaald */
  duur?: number;
  stapel?: StackRule;
  mods?: Mod[];
  /** aan/uit-toestand, bv. vliegend, bevroren, kikker */
  toestand?: string;
  /** hard: kan niet bewegen en niets doen; na afloop volgt weerstand */
  hard?: boolean;
  /** schade aan het eind van elke ronde (vergif) */
  tick?: number;
  /** vervangt het wapen zolang het effect er is (kikkertong) */
  wapen?: Wapen;
  beeld?: BeeldRef;
}
export interface ActiveEffect {
  fx: string;
  /** bron: null = los effect (drankje, spreuk); "slot:wapen", "talent", "niveau3" … */
  src: string | null;
  /** resterende rondes; null = blijvend */
  left: number | null;
}

// ---------- bouwstenen van acties, spreuken en voorwerpen ----------
export interface Upgrade {
  /** naam van de verbetering die een talent geeft, bv. "heetVuur" */
  sleutel: string;
  n?: number;
  duur?: number;
}
export type Stap =
  | { soort: "aanval" }
  | { soort: "schade"; n: number; upg?: Upgrade }
  | { soort: "genezing"; n: number; upg?: Upgrade }
  | { soort: "effect"; fx: string; duur?: number; opZelf?: boolean; upg?: Upgrade }
  | { soort: "weghalen"; fx?: string; toestand?: string }
  | { soort: "tekst"; tekst: string };

/** wie je als doelwit mag kiezen */
export type Doel = "vijand" | "vriend" | "ieder" | "zelf" | "geen";

export interface ActieDef {
  naam: string;
  ic?: string;
  beeld?: BeeldRef;
  doel: Doel;
  stappen: Stap[];
  /** korte uitleg; zonder tekst maakt de engine er zelf een uit de stappen */
  tekst?: string;
}

// ---------- voorwerpen ----------
export const SLOTS = ["wapen", "lichaam", "hand", "sieraad"] as const;
export type Slot = (typeof SLOTS)[number];
export interface Wapen {
  id?: string;
  naam: string;
  schade: number;
  bereik?: number;
}
export interface VoorwerpDef {
  naam: string;
  ic?: string;
  beeld?: BeeldRef;
  /** draagbaar op deze plek */
  slot?: Slot;
  /** effect zolang je het draagt */
  fx?: string;
  /** maakt het een wapen */
  schade?: number;
  bereik?: number;
  /** gebruiken: doel "zelf" = drinken (mag altijd), anders = gooien (kost je actie) */
  gebruik?: { doel: Doel; stappen: Stap[] };
  prijs: number;
  tekst: string;
}

// ---------- talentkaarten ----------
export type Eis = { heeftActie: string } | { heeftFamiliar: true };
export type Gift =
  | { effect: string }
  | { actie: string }
  | { upgrade: string }
  | { familiarEffect: string };
export interface TalentDef {
  naam: string;
  ic?: string;
  beeld?: BeeldRef;
  /** "alle" of een klasse zoals "magie" of "strijd" */
  klasse: string;
  max: number;
  eis?: Eis[];
  geeft: Gift[];
  tekst: string;
}

// ---------- wezens ----------
export type Kant = "goed" | "kwaad";
export interface Beloning {
  xp: number;
  goud: number;
  voorwerpen: string[];
}
/** sjabloon in de content; een wezen in het spel is daar een kopie van */
export interface WezenDef {
  naam: string;
  kant: Kant;
  klasse?: string;
  ic?: string;
  kleur?: string;
  beeld?: BeeldRef;
  basis: Stats;
  wapen?: Wapen;
  acties?: string[];
  slots?: Partial<Record<Slot, string>>;
  rugzak?: Record<string, number>;
  /** blijvende effecten van zichzelf, bv. de uil die altijd vliegt */
  aard?: string[];
  beloning?: Beloning;
}
export interface Wezen {
  id: string;
  soort: string;
  naam: string;
  kant: Kant;
  klasse?: string;
  ic?: string;
  kleur?: string;
  beeld?: BeeldRef;
  /** familiar: id van de held die hij volgt */
  baas?: string;
  basis: Stats;
  hp: number;
  fx: ActiveEffect[];
  acties: string[];
  wapen?: Wapen;
  slots: Partial<Record<Slot, string>>;
  rugzak: Record<string, number>;
  beloning?: Beloning | null;
  // groei (alleen helden)
  niveau?: number;
  xp?: number;
  /** open talentkeuzes */
  open?: number;
  aanbod?: string[] | null;
  talenten: Record<string, number>;
  treffers: Record<string, number>;
  upg: Record<string, true>;
}

// ---------- content en toestand ----------
export interface Content {
  effecten: Record<string, EffectDef>;
  voorwerpen: Record<string, VoorwerpDef>;
  acties: Record<string, ActieDef>;
  talenten: Record<string, TalentDef>;
  wezens: Record<string, WezenDef>;
}

export interface GameState {
  wezens: Wezen[];
  ronde: number;
  /** id van wie aan de beurt is */
  beurt: string | null;
  /** heeft wie aan de beurt is zijn actie al gedaan? */
  gedaan: boolean;
  goud: number;
  /** leveltempo 0,5–3 */
  tempo: number;
  log: LogEvent[];
}

// ---------- logboek ----------
/** Een gebeurtenis; text-nl.ts maakt er een zin van. Namen staan erin, zodat het logboek los leesbaar blijft. */
export type LogEvent = { ronde: number } & (
  | { t: "start" }
  | { t: "ronde" }
  | { t: "kanNiet"; wie: string }
  | { t: "effect"; wie: string; fx: string; duur: number | null }
  | { t: "ververst"; wie: string; fx: string }
  | { t: "voorbij"; wie: string; fx: string }
  | { t: "weggehaald"; wie: string; fx: string }
  | { t: "weerstand"; wie: string; fx: string }
  | { t: "schade"; wie: string; n: number; ruw: number; reductie: number; reden: string }
  | { t: "genezing"; wie: string; van: number; naar: number; door?: string }
  | { t: "verslagen"; wie: string }
  | { t: "worpen"; wie: string; worpen: number[] }
  | { t: "mis"; wie: string; doel: string; wapen: string; worp: number; kracht: number; nodig: number }
  | { t: "meester"; wie: string; wapen: string }
  | { t: "xp"; wie: string; n: number; reden: string }
  | { t: "niveau"; wie: string; niveau: number }
  | { t: "talent"; wie: string; talent: string }
  | { t: "rugzakVol"; wie: string }
  | { t: "draagt"; wie: string; voorwerp: string }
  | { t: "doetAf"; wie: string; voorwerp: string }
  | { t: "gebruikt"; wie: string; voorwerp: string; doel?: string }
  | { t: "geeft"; wie: string; aan: string; voorwerp: string }
  | { t: "koopt"; wie: string; voorwerp: string; prijs: number }
  | { t: "verkoopt"; wie: string; voorwerp: string; prijs: number }
  | { t: "buit"; van: string; goud: number; voorwerpen: string[]; aan?: string }
  | { t: "goud"; n: number }
  | { t: "tekst"; wie: string; tekst: string }
);
/** een gebeurtenis zonder rondenummer (dat vult log.ts in) */
export type LogInput = LogEvent extends infer E ? (E extends LogEvent ? Omit<E, "ronde"> : never) : never;
