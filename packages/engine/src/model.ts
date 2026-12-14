/**
 * Het woordenboek van de engine (eerste versie van de app, 13 december 2026).
 * Alles hier is gewone data (JSON-baar): content (wat er in het spel bestaat)
 * en toestand (hoe een gevecht er nu voor staat).
 * Veldnamen zijn Nederlands, omdat spelers content zelf invullen.
 *
 * Reikwijdte (CLAUDE.md §1): alleen encounters. Het verhaal maken de spelers.
 * (types.ts in deze map is een ouder, los begin; dit bestand is wat de engine gebruikt.)
 */

// ---------- waarden ----------
/** leven en mana zijn hier het MAXIMUM; de huidige waarde staat in Wezen.nu */
export const STAT_KEYS = ["leven", "mana", "kracht", "verdediging", "snelheid", "aanvalssnelheid", "reductie"] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type Stats = Record<StatKey, number>;
export type Hulpbron = "leven" | "mana";

/** set vervangt · add telt op · mul +x% (per groep optellen, groepen vermenigvuldigen) · reduce op restant */
export type ModOp = "set" | "add" | "mul" | "reduce";
export interface Mod {
  stat: StatKey;
  op: ModOp;
  v: number;
  /** alleen bij mul: binnen dezelfde groep tellen de procenten op */
  groep?: string;
}

// ---------- effecten ----------
/** ververs: zelfde effect + bron → alleen de duur begint opnieuw · stapel: komt er nog een bij · negeer: bestaande blijft */
export type StackRule = "ververs" | "stapel" | "negeer";
/** aantal rondes, of "eigenBeurt": verdwijnt aan het begin van de volgende beurt van de drager */
export type Duur = number | "eigenBeurt";
export interface EffectDef {
  naam: string;
  /** medaillon; zonder beeld toont de app de naam */
  beeld?: BeeldRef;
  duur?: Duur;
  stapel?: StackRule;
  mods?: Mod[];
  /** aan/uit-toestand: vliegend, bevroren, verdoofd, vergiftigd, kikker, weerstand, uitwijken */
  toestand?: string;
  /** hard: kan niet bewegen en niets doen; na afloop volgt 2 rondes weerstand */
  hard?: boolean;
  /** schade aan het eind van elke ronde (vergif) */
  tick?: number;
  /** vervangt het wapen zolang het effect er is (kikkertong) */
  wapen?: Wapen;
  /** niet als medaillon tonen (niveaus, uitrusting, talenten) */
  verborgen?: boolean;
}
export interface ActiefEffect {
  fx: string;
  /** bron: null = los effect (drank, spreuk); "slot:wapen", "talent", "niveau3" … */
  src: string | null;
  /** resterende rondes; null = blijvend of tot eigen beurt */
  left: number | null;
  totEigenBeurt?: boolean;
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
  | { soort: "herstel"; bron: Hulpbron; n: number; upg?: Upgrade }
  | { soort: "effect"; fx: string; duur?: number; opZelf?: boolean; upg?: Upgrade }
  | { soort: "weghalen"; fx?: string; toestand?: string }
  | { soort: "tekst"; tekst: string };

/** wie je als doelwit mag kiezen */
export type Doel = "vijand" | "vriend" | "ieder" | "zelf" | "geen";

export interface ActieDef {
  naam: string;
  beeld?: BeeldRef;
  /** spreuken kosten mana */
  spreuk?: boolean;
  /** manakosten; te weinig mana = kan niet */
  kost?: number;
  doel: Doel;
  stappen: Stap[];
  /** werkt op afstand: na afloop wijkt de spreker vanzelf uit (CLAUDE.md §5.13) */
  afstand?: boolean;
  /** in vakjes, alleen getoond als afstanden aan staan */
  bereik?: number;
  tekst: string;
}

// ---------- beelden ----------
/**
 * Verwijzing naar een gedeeld beeld plus een variant. Alleen de interface kijkt ernaar; de regels niet.
 * Kort: "wezen/trol". Met variant: { van: "wezen/trol", tint: "gif", maat: 0.8 }.
 * Zo delen veel dingen één beeld (zie docs/graphics.md, "Beeldlaag").
 */
export type BeeldRef = string | BeeldVariant;
export interface BeeldVariant {
  /** het basisbeeld, "soort/naam": wezen/…, icoon/…, fles/… */
  van: string;
  /** kleurvariant uit de tintenlijst van de app, bv. "gif", "ijs", "vuur", "steen" */
  tint?: string;
  /** groter of kleiner dan het basisbeeld, 1 = gelijk */
  maat?: number;
  /** spiegelen (links ↔ rechts) */
  spiegel?: boolean;
  /** klein teken erbovenop, ook een beeld ("icoon/kroon") */
  teken?: string;
}

// ---------- voorwerpen ----------
export const SLOTS = ["wapen", "hand", "hoofd", "lichaam", "voeten", "sieraad"] as const;
export type Slot = (typeof SLOTS)[number];
export interface Wapen {
  id?: string;
  naam: string;
  schade: number;
  /** vakjes; met bereik is het een afstandswapen */
  bereik?: number;
  /** telt op bij aanvalssnelheid: dolk +2, zwaard 0, strijdbijl −2 */
  snelheid?: number;
}
export interface VoorwerpDef {
  naam: string;
  beeld?: BeeldRef;
  /** vorm in het rugzakraster [breedte, hoogte]; standaard 1 × 1 */
  vorm?: [number, number];
  /** draagbaar op deze plek */
  slot?: Slot;
  /** effect zolang je het draagt */
  fx?: string;
  /** maakt het een wapen */
  schade?: number;
  bereik?: number;
  snelheid?: number;
  /** gebruiken: doel "zelf" = drinken (mag altijd), anders = gooien (kost je actie) */
  gebruik?: { doel: Doel; stappen: Stap[]; afstand?: boolean };
  /** mag in de gordel */
  drank?: boolean;
  /** spreukenboek (MM7): lezen leert deze spreuk; alleen voor deze klasse en vanaf dit niveau */
  leert?: { actie: string; klasse?: string; niveau?: number };
  /** buitlijsten: in welke groep en vanaf welk niveau; weglaten = berekend uit wat het is en wat het kost (docs/loot.md §6) */
  buit?: { groep?: string; niveau?: number; nooit?: boolean };
  prijs: number;
  tekst: string;
}

// ---------- talentkaarten ----------
export type Eis = { heeftActie: string } | { heeftFamiliar: true };
export type Gift = { effect: string } | { actie: string } | { upgrade: string } | { familiarEffect: string };
export interface TalentDef {
  naam: string;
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
  /** leveled lists (docs/loot.md §6): bovenop de vaste buit, getrokken op het groepsniveau */
  lijsten?: LijstAanroep[];
}

// ---------- leveled lists (Morrowind-stijl, docs/loot.md §6) ----------
/** een regel in een wezen: trek deze lijst (aantal keer); soort = bestiariumsoort voor onderdelen */
export interface LijstAanroep { lijst: string; aantal?: number; soort?: string }
export interface LijstRegel {
  niveau: number;
  /** herhaalt de regel (Morrowind zet een voorwerp daarvoor twee keer in de lijst) */
  gewicht?: number;
  item?: string;
  lijst?: string;
  goud?: [number, number];
  /** onderdelen / essence van de soort uit de aanroep */
  delen?: boolean;
  essence?: boolean;
  /** een berekende groep, bv. "drank:healing" (wordt lijst g:drank:healing) */
  groep?: string;
  /** alle groepen die zo beginnen, bv. "drank:": één regel per groep, vanaf het laagste niveau in die groep */
  groepen?: string;
}
export interface Lijst {
  naam?: string;
  /** Chance None, 0–100 */
  kansNiets?: number;
  /** Calculate from all levels <= PC level: uit alle regels tot het niveau, anders alleen uit het hoogste niveau */
  alleNiveaus?: boolean;
  /** Calculate for each item in count: bij aantal n elke keer opnieuw trekken */
  elk?: boolean;
  regels: LijstRegel[];
}
/** sjabloon in de content; een wezen in het spel is daar een kopie van */
export interface WezenDef {
  naam: string;
  kant: Kant;
  klasse?: string;
  beeld?: BeeldRef;
  basis: Stats;
  wapen?: Wapen;
  acties?: string[];
  slots?: Partial<Record<Slot, string>>;
  rugzak?: string[];
  gordel?: (string | null)[];
  /** blijvende effecten van zichzelf, bv. de uil die altijd vliegt */
  aard?: string[];
  beloning?: Beloning;
  /** soort uit het bestiarium (bv. "troll"): bepaalt welke buitlijsten hij krijgt en welke onderdelen hij laat vallen */
  bestiarium?: string;
}

/** een voorwerp in het rugzakraster */
export interface Stuk {
  id: string;
  item: string;
  x: number;
  y: number;
  gedraaid?: boolean;
}

export interface Wezen {
  id: string;
  soort: string;
  naam: string;
  kant: Kant;
  klasse?: string;
  beeld?: BeeldRef;
  /** familiar: id van de held die hij volgt */
  baas?: string;
  basis: Stats;
  nu: Record<Hulpbron, number>;
  fx: ActiefEffect[];
  acties: string[];
  wapen?: Wapen;
  slots: Partial<Record<Slot, string>>;
  rugzak: Stuk[];
  /** vier snelvakken; elk vak noemt een drank-soort uit de rugzak */
  gordel: (string | null)[];
  beloning?: Beloning | null;
  /** volgorde van binnenkomst, voor gelijke aanvalssnelheid */
  nr: number;
  // groei (alleen helden)
  niveau?: number;
  xp?: number;
  /** open talentkeuzes */
  open?: number;
  aanbod?: string[] | null;
  talenten: Record<string, number>;
  treffers: Record<string, number>;
  upg: Record<string, true>;
  /** laatst gesproken spreuken, nieuwste eerst (de hand) */
  recent: string[];
  /** woede per tegenstander-id: wie hem aanvalt of raakt, wordt eerder zijn doelwit (zakt elke ronde) */
  woede?: Record<string, number>;
}

// ---------- content en toestand ----------
export interface Content {
  effecten: Record<string, EffectDef>;
  voorwerpen: Record<string, VoorwerpDef>;
  acties: Record<string, ActieDef>;
  talenten: Record<string, TalentDef>;
  wezens: Record<string, WezenDef>;
  /** leveled lists; gevuld bij het laden (buitlijsten.ts) */
  lijsten?: Record<string, Lijst>;
}

export interface GameState {
  wezens: Wezen[];
  ronde: number;
  /** volgorde van deze ronde (ids), op aanvalssnelheid */
  volgorde: string[];
  /** id van wie aan de beurt is */
  beurt: string | null;
  /** heeft wie aan de beurt is zijn actie al gedaan? */
  gedaan: boolean;
  goud: number;
  /** leveltempo 0,5–3 */
  tempo: number;
  /** afstanden aan of uit (CLAUDE.md §5.13) */
  afstanden: boolean;
  /** buit die bij niemand paste */
  grond: string[];
  log: LogEvent[];
  /** toestand van de random-generator (met seed) */
  rng: number;
  /** teller voor nieuwe ids */
  teller: number;
  /** "tussen" = tussen de gevechten (rusten, klaarzetten); leeg of "gevecht" = er wordt gevochten */
  fase?: "gevecht" | "tussen";
  /** hoe het vorige gevecht afliep, voor het venster tussen de gevechten */
  vorig?: Terugblik | null;
  /** buit van verslagen monsters; wordt pas bij het einde van het gevecht getrokken en verdeeld (docs/loot.md §6) */
  buitPot?: BuitBron[];
}

/** iets wat buit geeft: een verslagen monster, later ook een beloning of een kist (docs/loot.md §6.3) */
export interface BuitBron {
  van: string;
  goud?: number;
  voorwerpen?: string[];
  lijsten?: LijstAanroep[];
}

export interface Terugblik {
  uitslag: "gewonnen" | "verslagen" | "gestopt";
  xp: number;
  goud: number;
  voorwerpen: string[];
  rondes: number;
}

// ---------- logboek ----------
/** Een gebeurtenis; tekst-nl.ts maakt er een zin van. Worpgetallen staan er nooit in (§5.14). */
export type LogEvent = { ronde: number } & (
  | { t: "start" }
  | { t: "ronde" }
  | { t: "kanNiet"; wie: string }
  | { t: "effect"; wie: string; fx: string; duur: number | null }
  | { t: "ververst"; wie: string; fx: string }
  | { t: "voorbij"; wie: string; fx: string }
  | { t: "weggehaald"; wie: string; fx: string }
  | { t: "weerstand"; wie: string; fx: string }
  | { t: "raak"; wie: string; doel: string; wapen: string; superworp: boolean }
  | { t: "mis"; wie: string; doel: string; wapen: string }
  | { t: "ontwijkt"; wie: string; van: string }
  | { t: "schade"; wie: string; n: number; reden: string }
  | { t: "herstel"; wie: string; bron: Hulpbron; van: number; naar: number }
  | { t: "spreekt"; wie: string; actie: string; doel?: string }
  | { t: "verslagen"; wie: string }
  | { t: "niemand"; wie: string }
  | { t: "boos"; wie: string; op: string }
  | { t: "verloren" }
  | { t: "gewonnen" }
  | { t: "rust" }
  | { t: "begin" }
  | { t: "leert"; wie: string; spreuk: string }
  | { t: "wakker"; wie: string }
  | { t: "meester"; wie: string; wapen: string }
  | { t: "xp"; wie: string; n: number; reden: string }
  | { t: "niveau"; wie: string; niveau: number }
  | { t: "talent"; wie: string; talent: string }
  | { t: "draagt"; wie: string; voorwerp: string }
  | { t: "doetAf"; wie: string; voorwerp: string }
  | { t: "gebruikt"; wie: string; voorwerp: string; doel?: string }
  | { t: "geeft"; wie: string; aan: string; voorwerp: string }
  | { t: "buit"; van: string; goud: number; voorwerpen: string[]; aan?: string }
  | { t: "opGrond"; voorwerp: string }
  | { t: "erbij"; wie: string }
  | { t: "weg"; wie: string }
  | { t: "tekst"; wie: string; tekst: string }
);
/** een gebeurtenis zonder rondenummer (dat vult log() in) */
export type LogInput = LogEvent extends infer E ? (E extends LogEvent ? Omit<E, "ronde"> : never) : never;
