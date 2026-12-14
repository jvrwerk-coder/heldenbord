/**
 * Buit verdelen met leveled lists, zoals Morrowind (docs/loot.md §6), en de spreukenboeken (§7).
 *
 * Berekend, niet met de hand ingevuld:
 * - metBuit(content) zet bij het laden alles in de content wat kan vallen (de lootbibliotheek, spreukenboeken,
 *   gewone en betoverde wapens en pantser uit de armory, legendarische stukken). Zo bestaat elk voorwerp echt
 *   en blijven opslagen geldig.
 * - Elk voorwerp krijgt een groep (wat het is) en een niveau (wat het kost, of bij wapens en pantser: materiaal,
 *   kwaliteit en zeldzaamheid). Elke groep wordt vanzelf een lijst "g:<groep>". Een nieuw voorwerp doet dus
 *   meteen mee; met `buit` in het voorwerp kun je dat bijsturen.
 * - buitlijsten.json bevat alleen de opbouw: welke groepen samen een lijst vormen, met kansen en gewichten.
 * - Welke lijsten een monster krijgt, volgt uit het monster zelf (lijstenVoorWezen).
 * - trekLijst lost een lijst op het groepsniveau op (bij Morrowind het spelersniveau).
 */
import type { Content, Lijst, LijstAanroep, LijstRegel, VoorwerpDef, Wezen } from "./model.ts";
import { type Item, generateItem, itemId, itemToHeldenbord, standardArmory } from "./armory.ts";
import { type LootItem, allLootItems, essenceOf, lootId, lootToHeldenbord, partsOf, standardLoot } from "./loot.ts";
import { type Species, standardBestiary } from "./bestiary.ts";
import data from "../content/buitlijsten.json" with { type: "json" };

export interface BuitData {
  /** per spreuk (actie-id): vanaf welk niveau het boek te lezen is (de kring, MM7); anders berekend uit de manakost */
  boeken?: Record<string, { niveau: number; klasse?: string }>;
  /** de opbouw: lijsten die groepen en andere lijsten samenvoegen */
  lijsten: Record<string, Lijst>;
}
export const standaardBuit = data as unknown as BuitData;

// ---------- ids ----------
export const armoryVoorwerp = (it: Item) => `a_${itemId(it)}`;
export const lootVoorwerp = (it: LootItem) => `b_${lootId(it)}`;
export const boekVoorwerp = (actie: string) => `boek_${actie}`;
export const groepLijst = (groep: string) => `g:${groep}`;

// ---------- niveaus ----------
const TIER_NIVEAU: Record<number, number> = { 1: 1, 2: 3, 3: 6, 4: 10, 5: 14, 6: 18 };
const KWALITEIT_NIVEAU: Record<string, number> = { crude: 0, common: 0, fine: 1, superior: 3, exquisite: 5, masterwork: 7 };
const ZELDZAAM_NIVEAU: Record<string, number> = { common: 0, uncommon: 2, rare: 5, epic: 9, legendary: 15, artifact: 20 };
/** niveau van een wapen of pantser: materiaal + kwaliteit + zeldzaamheid */
export function itemNiveau(it: Item): number {
  const m = standardArmory.materials[it.material];
  return Math.max(1, (TIER_NIVEAU[m?.tier ?? 1] ?? 1) + (KWALITEIT_NIVEAU[it.quality] ?? 0) + (ZELDZAAM_NIVEAU[it.rarity] ?? 0));
}
/** niveau uit de prijs, binnen een familie (drank, edelsteen, …): het goedkoopste is niveau 1, elke verdubbeling +3 */
export const prijsNiveau = (prijs: number, goedkoopst: number) =>
  prijs <= 0 || goedkoopst <= 0 ? 1 : Math.min(30, Math.max(1, 1 + Math.round(3 * Math.log2(prijs / goedkoopst))));
/** kring van een spreukenboek zonder vaste waarde: uit de manakost */
const kringUitKost = (kost: number) => Math.max(1, 1 + 2 * (kost - 1));

// ---------- in welke groep hoort iets ----------
const LOOT_GROEP: Record<string, (base: string) => string | null> = {
  potion: (b) => `drank:${b.replace(/^potion-/, "")}`,
  scroll: (b) => `rol:${b.replace(/^scroll-/, "")}`,
  bomb: () => "bom", food: () => "eten", gem: () => "edelsteen", trinket: () => "snuisterij", trade: () => "snuisterij",
  herb: () => "kruid", key: () => "sleutel", lore: () => "sleutel", curiosity: () => "curiositeit",
};
function lootGroep(it: LootItem): string | null {
  if (it.base.startsWith("material:")) return "materiaal";
  if (it.base.startsWith("part:") || it.base.startsWith("essence:")) return null; // vallen via delen / essence
  const b = standardLoot.bases[it.base];
  return b ? (LOOT_GROEP[b.kind]?.(it.base) ?? "curiositeit") : null;
}
function armoryGroep(it: Item): string {
  if (it.rarity === "legendary" || it.rarity === "artifact") return "legendarisch";
  return `${it.kind === "weapon" ? "wapen" : "pantser"}:${it.rarity === "common" ? "gewoon" : "betoverd"}`;
}
/** een voorwerp zonder bekende herkomst (zelf gemaakt, uit standaard.json): wat is het? */
export function groepUitEigenschappen(d: VoorwerpDef): string | null {
  if (d.leert) return "boek";
  if (d.slot === "wapen") return "wapen:gewoon";
  if (d.slot) return "pantser:gewoon";
  const herstel = d.gebruik?.stappen.find((x) => x.soort === "herstel") as { bron?: string } | undefined;
  if (herstel) return herstel.bron === "mana" ? "drank:magicka" : "drank:healing";
  if (d.gebruik && d.drank) return "drank:overig";
  if (d.gebruik) return d.gebruik.doel === "ieder" ? "bom" : "rol:overig";
  if (d.prijs >= 10) return "snuisterij";
  return "curiositeit";
}

export interface BuitInfo { groep: string; niveau: number }

// ---------- content opbouwen ----------

/** een spreukenboek voor een spreuk (MM7): lezen leert de spreuk */
export function maakBoek(c: Content, actie: string, niveau: number, klasse = "magie"): VoorwerpDef {
  const a = c.acties[actie]!;
  const tint = typeof a.beeld === "object" && a.beeld && "tint" in a.beeld ? a.beeld.tint : undefined;
  return {
    naam: `Spreukenboek: ${a.naam}`,
    beeld: { van: "icoon/boek", ...(tint ? { tint } : {}) },
    vorm: [2, 2],
    prijs: 10 * niveau,
    leert: { actie, klasse, niveau },
    tekst: `leert de spreuk ${a.naam} (vanaf niveau ${niveau})`,
  };
}

/** alles wat in de wereld kan vallen: de armory-voorwerpen (gewone combinaties, vaste betoverde sets, legendarisch) */
function armoryVoorwerpen(): Item[] {
  const uit: Item[] = [];
  for (const [type, t] of Object.entries(standardArmory.types)) {
    if (t.natural) continue;
    for (const [mat, mt] of Object.entries(standardArmory.materials)) {
      if (t.accepts.includes(mt.category)) uit.push({ kind: t.kind, type, material: mat, quality: "common", enchantments: [], rarity: "common" });
    }
  }
  for (const [ki, kind] of (["weapon", "armour"] as const).entries()) {
    for (const [ri, rarity] of ["uncommon", "rare", "epic"].entries()) {
      for (let i = 0; i < 40; i++) {
        const it = generateItem({ seed: (1401 + ki) * 1000 + ri * 100 + i, kind, rarity });
        if (it) uit.push(it);
      }
    }
  }
  uit.push(...Object.values(standardArmory.legendary));
  return uit;
}

/**
 * Content met alles erin wat kan vallen, de berekende groeplijsten (g:…) en de opbouwlijsten uit buitlijsten.json.
 * `c.buitInfo` zegt per voorwerp in welke groep en op welk niveau het zit.
 */
export function metBuit(basis: Content, buit: BuitData = standaardBuit): Content & { buitInfo: Record<string, BuitInfo> } {
  const c: Content = { ...basis, voorwerpen: { ...basis.voorwerpen }, effecten: { ...basis.effecten }, lijsten: {} };
  const info: Record<string, BuitInfo> = {};
  const groep: Record<string, string> = {};
  const vast: Record<string, number> = {}; // niveau dat al vaststaat (armory, boeken)
  const nooit = new Set<string>(); // onderdelen en essences: die vallen via "delen" / "essence", niet uit een groep
  const opNaam = new Map(Object.entries(basis.voorwerpen).map(([id, d]) => [d.naam, id] as const));

  // 1. de lootbibliotheek; staat iets met dezelfde naam al in de content (Kleine helende drank), dan is dat hetzelfde voorwerp
  for (const it of allLootItems()) {
    const hb = lootToHeldenbord(it);
    const g = lootGroep(it);
    const bestaand = opNaam.get(hb.voorwerp.naam);
    const id = bestaand ?? lootVoorwerp(it);
    if (!bestaand && !c.voorwerpen[id]) {
      c.voorwerpen[id] = hb.voorwerp;
      if (hb.effect) c.effecten[hb.effect.id] = hb.effect.def;
    }
    if (g && !groep[id]) groep[id] = g;
    else if (!g && !bestaand) nooit.add(id);
  }
  // 2. wapens en pantser
  for (const it of armoryVoorwerpen()) {
    const id = armoryVoorwerp(it);
    if (c.voorwerpen[id]) continue;
    const hb = itemToHeldenbord(it);
    c.voorwerpen[id] = hb.voorwerp;
    if (hb.effect) c.effecten[hb.effect.id] = hb.effect.def;
    groep[id] = armoryGroep(it);
    // legendarisch: vast niveau 15, artefact 20 (anders zou het pas ver na het eind van het spel vallen)
    vast[id] = groep[id] === "legendarisch" ? ZELDZAAM_NIVEAU[it.rarity]! : itemNiveau(it);
  }
  // 3. een spreukenboek voor elke spreuk
  for (const [actie, a] of Object.entries(c.acties)) {
    if (!a.spreuk) continue;
    const id = boekVoorwerp(actie);
    const kring = buit.boeken?.[actie]?.niveau ?? kringUitKost(a.kost ?? 1);
    if (!c.voorwerpen[id]) c.voorwerpen[id] = maakBoek(c, actie, kring, buit.boeken?.[actie]?.klasse);
    groep[id] = "boek";
    vast[id] = c.voorwerpen[id]!.leert?.niveau ?? kring;
  }
  // 4. groep en niveau voor elk voorwerp
  const familie = (g: string) => g.split(":")[0]!;
  const goedkoopst: Record<string, number> = {};
  const voorlopig: [string, string, VoorwerpDef][] = [];
  for (const [id, d] of Object.entries(c.voorwerpen)) {
    if (d.buit?.nooit || (nooit.has(id) && !d.buit?.groep)) continue;
    const g = d.buit?.groep ?? groep[id] ?? groepUitEigenschappen(d);
    if (!g) continue;
    voorlopig.push([id, g, d]);
    if (d.prijs > 0 && vast[id] == null) goedkoopst[familie(g)] = Math.min(goedkoopst[familie(g)] ?? Infinity, d.prijs);
  }
  for (const [id, g, d] of voorlopig) {
    info[id] = { groep: g, niveau: d.buit?.niveau ?? vast[id] ?? prijsNiveau(d.prijs, goedkoopst[familie(g)] ?? d.prijs) };
  }
  // 5. elke groep wordt een lijst; dranken en rollen groeien mee (alleen het beste dat past), de rest uit alle niveaus
  for (const [id, { groep: g, niveau }] of Object.entries(info)) {
    const l = (c.lijsten![groepLijst(g)] ??= { naam: g, alleNiveaus: !/^(drank|rol):/.test(g), regels: [] });
    l.regels.push({ niveau, item: id });
  }
  for (const l of Object.values(c.lijsten!)) l.regels.sort((a, b) => a.niveau - b.niveau);
  // 6. de opbouwlijsten: "groep" wordt een verwijzing, "groepen" één regel per passende groep
  const laagste = (g: string) => c.lijsten![groepLijst(g)]!.regels[0]!.niveau;
  const groepIds = Object.keys(c.lijsten!);
  for (const [id, l] of Object.entries(buit.lijsten)) {
    const regels: LijstRegel[] = [];
    for (const r of l.regels) {
      const { groep: g, groepen, ...rest } = r;
      if (g) { if (c.lijsten![groepLijst(g)]) regels.push({ ...rest, niveau: Math.max(r.niveau, laagste(g)), lijst: groepLijst(g) }); }
      else if (groepen) {
        for (const k of groepIds) {
          if (!k.startsWith(`g:${groepen}`)) continue;
          regels.push({ ...rest, niveau: Math.max(r.niveau, laagste(k.slice(2))), lijst: k });
        }
      } else regels.push(r);
    }
    c.lijsten![id] = { ...l, regels };
  }
  return Object.assign(c, { buitInfo: info });
}

/** klopt elke verwijzing? (lege lijst = alles goed) */
export function controleerLijsten(c: Content): string[] {
  const e: string[] = [];
  for (const [id, l] of Object.entries(c.lijsten ?? {})) {
    if (!l.regels.length) e.push(`${id}: geen regels`);
    if (l.kansNiets != null && (l.kansNiets < 0 || l.kansNiets > 100)) e.push(`${id}: kans op niets buiten 0–100`);
    for (const r of l.regels) {
      if (r.item && !c.voorwerpen[r.item]) e.push(`${id}: onbekend voorwerp ${r.item}`);
      if (r.lijst && !c.lijsten?.[r.lijst]) e.push(`${id}: onbekende lijst ${r.lijst}`);
      const soorten = [r.item, r.lijst, r.goud, r.delen, r.essence].filter((x) => x != null).length;
      if (soorten !== 1) e.push(`${id}: een regel wijst naar ${soorten} dingen`);
    }
  }
  for (const w of Object.values(c.wezens)) {
    if (w.bestiarium && !standardBestiary.species[w.bestiarium]) e.push(`${w.naam}: onbekende bestiariumsoort ${w.bestiarium}`);
    for (const a of w.beloning?.lijsten ?? []) if (!c.lijsten?.[a.lijst]) e.push(`${w.naam}: onbekende lijst ${a.lijst}`);
  }
  return e;
}

// ---------- trekken ----------

export interface Trekking { goud: number; items: string[] }
const leeg = (): Trekking => ({ goud: 0, items: [] });

function bruikbaar(r: LijstRegel, soort?: Species): boolean {
  if (r.delen) return !!soort && partsOf(soort).length > 0;
  if (r.essence) return !!soort && !!essenceOf(soort);
  return true;
}

/** één keer een lijst oplossen op een niveau (Morrowind-regels, docs/loot.md §6) */
export function trekLijst(r: () => number, c: Content, lijst: string, niveau: number, soort?: string, diepte = 0): Trekking {
  const l = c.lijsten?.[lijst];
  if (!l || diepte > 8) return leeg();
  if (l.kansNiets && r() * 100 < l.kansNiets) return leeg();
  const sp = soort ? standardBestiary.species[soort] : undefined;
  const geldig = l.regels.filter((x) => x.niveau <= niveau && bruikbaar(x, sp));
  if (!geldig.length) return leeg();
  const hoogste = Math.max(...geldig.map((x) => x.niveau));
  const kies = l.alleNiveaus ? geldig : geldig.filter((x) => x.niveau === hoogste);
  const tot = kies.reduce((n, x) => n + (x.gewicht ?? 1), 0);
  let worp = r() * tot;
  const regel = kies.find((x) => (worp -= x.gewicht ?? 1) < 0) ?? kies[kies.length - 1]!;
  if (regel.item) return { goud: 0, items: [regel.item] };
  if (regel.goud) return { goud: regel.goud[0] + Math.floor(r() * (regel.goud[1] - regel.goud[0] + 1)), items: [] };
  if (regel.lijst) return trekLijst(r, c, regel.lijst, niveau, soort, diepte + 1);
  if (regel.delen && sp) {
    const delen = partsOf(sp);
    return { goud: 0, items: [lootVoorwerp({ base: `part:${delen[Math.floor(r() * delen.length)]}`, species: soort })] };
  }
  if (regel.essence && sp) return { goud: 0, items: [lootVoorwerp({ base: `essence:${essenceOf(sp)}` })] };
  return leeg();
}

/** een aanroep uit een wezen: aantal keer; met "elk" telkens opnieuw getrokken, anders één trekking herhaald */
export function trekAanroep(r: () => number, c: Content, a: LijstAanroep, niveau: number): Trekking {
  const n = Math.max(1, a.aantal ?? 1);
  const l = c.lijsten?.[a.lijst];
  const uit = leeg();
  const een = () => trekLijst(r, c, a.lijst, niveau, a.soort);
  const eerste = een();
  for (let i = 0; i < n; i++) {
    const t = i > 0 && l?.elk ? een() : eerste;
    uit.goud += t.goud;
    uit.items.push(...t.items);
  }
  return uit;
}

/** welke lijsten passen bij een bestiariumsoort (voor monsters uit het bestiarium) */
export function lijstenVoorSoort(id: string, s: Species = standardBestiary.species[id]!): LijstAanroep[] {
  const t = s.traits ?? [];
  const gereedschap = t.includes("tool-user") || s.society === "civilised" || s.society === "tribal";
  const magier = t.includes("spellmaster") || t.includes("innate-magic") || s.mind === "brilliant";
  const uit: LijstAanroep[] = [];
  if (gereedschap) uit.push({ lijst: magier ? "l_buit_magier" : "l_buit_krijger", soort: id });
  if (partsOf(s).length) uit.push({ lijst: "l_buit_beest", soort: id });
  if (essenceOf(s)) uit.push({ lijst: "l_buit_geest", soort: id });
  if (t.includes("hoarder")) uit.push({ lijst: "l_buit_schat", soort: id });
  return uit;
}

/**
 * Welke lijsten een monster krijgt, berekend uit het monster (docs/loot.md §6.2):
 * staat er een bestiariumsoort bij, dan uit die soort; anders uit wat het kan (spreuken → magiër,
 * een wapen → krijger, anders beest). Sterkere monsters (meer XP) trekken vaker.
 * Lijsten die in de beloning zelf staan, gaan voor.
 */
export function lijstenVoorWezen(c: Content, w: Pick<Wezen, "soort" | "acties" | "beloning"> & { wapen?: { naam: string } }): LijstAanroep[] {
  if (w.beloning?.lijsten) return w.beloning.lijsten;
  const def = c.wezens[w.soort];
  const sp = def?.bestiarium;
  let uit: LijstAanroep[];
  if (sp && standardBestiary.species[sp]) uit = lijstenVoorSoort(sp);
  else if (w.acties.some((a) => c.acties[a]?.spreuk)) uit = [{ lijst: "l_buit_magier" }];
  else if (w.wapen) uit = [{ lijst: "l_buit_krijger" }];
  else uit = [{ lijst: "l_buit_beest" }];
  if (!uit.length) uit = [{ lijst: "l_buit_beest", ...(sp ? { soort: sp } : {}) }];
  const extra = Math.floor((w.beloning?.xp ?? 0) / 10);
  return uit.map((a, i) => (i === 0 && extra ? { ...a, aantal: (a.aantal ?? 1) + extra } : a));
}
