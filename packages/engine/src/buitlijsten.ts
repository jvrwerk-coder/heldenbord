/**
 * Buit verdelen met leveled lists, zoals Morrowind (docs/loot.md §6), en de spreukenboeken (§7).
 *
 * - metBuit(content) zet bij het laden alles in de content waar lijsten naar kunnen wijzen: de hele
 *   lootbibliotheek, de spreukenboeken en vaste pools uit de armory. Recepten in de lijsten worden
 *   omgezet in voorwerp-ids. Zo bestaat elk voorwerp dat kan vallen echt, en blijven opslagen geldig.
 * - trekLijst lost een lijst op een niveau op: kans op niets, regels tot het niveau, alle niveaus
 *   of alleen het hoogste, geneste lijsten.
 * - Het niveau is het groepsniveau (bij Morrowind het spelersniveau).
 */
import type { Content, Lijst, LijstAanroep, LijstRegel, VoorwerpDef } from "./model.ts";
import { type Item, generateItem, itemId, itemToHeldenbord, standardArmory } from "./armory.ts";
import { type LootItem, allLootItems, essenceOf, lootId, lootToHeldenbord, partsOf } from "./loot.ts";
import { type Species, standardBestiary } from "./bestiary.ts";
import data from "../content/buitlijsten.json" with { type: "json" };

export interface BuitData {
  /** per spreuk (actie-id): vanaf welk niveau het boek te lezen is (de kring, MM7) */
  boeken: Record<string, { niveau: number; klasse?: string }>;
  lijsten: Record<string, Lijst>;
}
export const standaardBuit = data as unknown as BuitData;

// ---------- ids ----------
export const armoryVoorwerp = (it: Item) => `a_${itemId(it)}`;
export const lootVoorwerp = (it: LootItem) => `b_${lootId(it)}`;
export const boekVoorwerp = (actie: string) => `boek_${actie}`;

// ---------- niveau van een armory-voorwerp (docs/loot.md §6) ----------
const TIER_NIVEAU: Record<number, number> = { 1: 1, 2: 3, 3: 6, 4: 10, 5: 14, 6: 18 };
const KWALITEIT_NIVEAU: Record<string, number> = { crude: 0, common: 0, fine: 1, superior: 3, exquisite: 5, masterwork: 7 };
const ZELDZAAM_NIVEAU: Record<string, number> = { common: 0, uncommon: 2, rare: 5, epic: 9, legendary: 15, artifact: 20 };
export function itemNiveau(it: Item): number {
  const m = standardArmory.materials[it.material];
  return Math.max(1, (TIER_NIVEAU[m?.tier ?? 1] ?? 1) + (KWALITEIT_NIVEAU[it.quality] ?? 0) + (ZELDZAAM_NIVEAU[it.rarity] ?? 0));
}

// ---------- content opbouwen ----------

function zetArmory(c: Content, it: Item): string {
  const id = armoryVoorwerp(it);
  if (!c.voorwerpen[id]) {
    const hb = itemToHeldenbord(it);
    c.voorwerpen[id] = hb.voorwerp;
    if (hb.effect) c.effecten[hb.effect.id] = hb.effect.def;
  }
  return id;
}
function zetLoot(c: Content, it: LootItem): string {
  const id = lootVoorwerp(it);
  if (!c.voorwerpen[id]) {
    const hb = lootToHeldenbord(it);
    c.voorwerpen[id] = hb.voorwerp;
    if (hb.effect) c.effecten[hb.effect.id] = hb.effect.def;
  }
  return id;
}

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

/** de pool van een lijst met "maak": alle gewone type × materiaal, of een vaste set betoverde voorwerpen */
function pool(c: Content, l: Lijst): LijstRegel[] {
  const m = l.maak!;
  const uit: LijstRegel[] = [];
  const gezien = new Set<string>();
  const voeg = (it: Item) => {
    const id = zetArmory(c, it);
    if (gezien.has(id)) return;
    gezien.add(id);
    uit.push({ niveau: itemNiveau(it), item: id });
  };
  const zeldzaam = Array.isArray(m.zeldzaamheid) ? m.zeldzaamheid : [m.zeldzaamheid];
  for (const [ri, rar] of zeldzaam.entries()) {
    if (rar === "common" && !m.aantal) {
      for (const [type, t] of Object.entries(standardArmory.types)) {
        if (t.kind !== m.soort || t.natural) continue;
        for (const [mat, mt] of Object.entries(standardArmory.materials)) {
          if (t.accepts.includes(mt.category)) voeg({ kind: t.kind, type, material: mat, quality: "common", enchantments: [], rarity: "common" });
        }
      }
    } else {
      for (let i = 0; i < (m.aantal ?? 20); i++) {
        const it = generateItem({ seed: (m.seed ?? 1) * 1000 + ri * 100 + i, kind: m.soort, rarity: rar });
        if (it) voeg(it);
      }
    }
  }
  return uit;
}

/** zet een recept-regel om in een regel met een voorwerp-id */
function vastRegel(c: Content, r: LijstRegel, boeken: BuitData["boeken"]): LijstRegel {
  const { armory, loot, boek, ...rest } = r;
  if (armory) {
    const it: Item | undefined = armory.legendary
      ? standardArmory.legendary[armory.legendary]
      : { kind: standardArmory.types[armory.type!]!.kind, type: armory.type!, material: armory.material!, quality: armory.quality ?? "common", enchantments: armory.enchantments ?? [], rarity: armory.rarity ?? "common" };
    if (!it) throw new Error(`onbekend legendarisch voorwerp ${armory.legendary}`);
    return { ...rest, item: zetArmory(c, it) };
  }
  if (loot) return { ...rest, item: zetLoot(c, loot) };
  if (boek) {
    if (!c.voorwerpen[boekVoorwerp(boek)] && c.acties[boek]) c.voorwerpen[boekVoorwerp(boek)] = maakBoek(c, boek, boeken[boek]?.niveau ?? 1, boeken[boek]?.klasse);
    return { ...rest, item: boekVoorwerp(boek) };
  }
  return r;
}

/** content met alles erin wat buitlijsten kunnen geven, en de uitgeschreven lijsten */
export function metBuit(basis: Content, buit: BuitData = standaardBuit): Content {
  const c: Content = { ...basis, voorwerpen: { ...basis.voorwerpen }, effecten: { ...basis.effecten }, lijsten: {} };
  for (const it of allLootItems()) zetLoot(c, it);
  for (const [actie, a] of Object.entries(c.acties)) {
    if (a.spreuk && !c.voorwerpen[boekVoorwerp(actie)]) c.voorwerpen[boekVoorwerp(actie)] = maakBoek(c, actie, buit.boeken[actie]?.niveau ?? 1, buit.boeken[actie]?.klasse);
  }
  for (const [id, l] of Object.entries(buit.lijsten)) {
    const regels = l.regels.map((r) => vastRegel(c, r, buit.boeken));
    if (l.maak) regels.push(...pool(c, l));
    const { maak: _m, ...rest } = l;
    c.lijsten![id] = { ...rest, regels };
  }
  return c;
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
  for (const w of Object.values(c.wezens)) for (const a of w.beloning?.lijsten ?? []) {
    if (!c.lijsten?.[a.lijst]) e.push(`${w.naam}: onbekende lijst ${a.lijst}`);
    if (a.soort && !standardBestiary.species[a.soort]) e.push(`${w.naam}: onbekende soort ${a.soort}`);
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
