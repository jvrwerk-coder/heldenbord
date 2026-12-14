/**
 * De Universal Bestiary in de app (docs/bestiary.md): elke soort wordt een monster in de kiezer.
 * De catalogus is Engels; hier krijgt elke soort zijn Nederlandse naam, een beeld en een groep.
 */
import {
  type BeeldVariant, type Content, type Species, type WezenDef,
  bestiaryAttacksNl, bestiaryNamesNl, resistances, standaardContent, standardBestiary, toHeldenbord,
} from "@heldenbord/engine";
import { heeftPlaatje } from "./beeld/bank.ts";

/** een groep in de kiezer: tab met naam en de soorten erin */
export interface Groep { id: string; naam: string; soorten: string[] }

const MAAT: Record<Species["size"], number> = { tiny: 0.55, small: 0.75, medium: 0.9, large: 1.04, huge: 1.14, gargantuan: 1.24 };

/** in welke tab een soort staat */
function groepVan(s: Species): string {
  const { domain, order } = s.taxonomy;
  if (order === "animal") return "dieren";
  if (domain === "mortal" && (order === "humanoid" || order === "beastfolk" || order === "plantfolk")) return "volken";
  if (domain === "mortal" || domain === "aberration") return "beesten";
  if (domain === "undead") return "ondoden";
  if (domain === "fey") return "feeen";
  if (domain === "celestial" || domain === "fiend") return "hemel";
  return "geesten"; // elemental, construct, ooze
}

export const GROEP_NAMEN: Record<string, string> = {
  heldenbord: "Heldenbord", dieren: "Dieren", volken: "Volken", beesten: "Beesten",
  ondoden: "Ondoden", feeen: "Feeën", geesten: "Geesten en bouwsels", hemel: "Hemel en hel",
};

/**
 * Het beeld van een soort: een eigen plaatje als het er is (img/wezen/<id>.webp),
 * anders een passend silhouet met een tint en maat (gedeelde beelden, CLAUDE.md §6).
 */
function beeldVoor(id: string, s: Species): BeeldVariant {
  const maat = MAAT[s.size];
  if (heeftPlaatje(`wezen/${id}`)) return { van: `wezen/${id}`, maat };
  const t = s.traits;
  const r = resistances(s);
  const van =
    t.includes("wings") && (s.size === "tiny" || s.size === "small" || s.taxonomy.family.includes("avian")) ? "wezen/uil"
    : s.magickaMultiplier >= 2 && s.body === "biped" ? "wezen/heks"
    : t.includes("tool-user") && s.size === "medium" && s.body === "biped" ? "wezen/strijder"
    : "wezen/trol";
  const tint =
    t.includes("celestial") ? "goud"
    : t.includes("fiend") ? "bloed"
    : t.includes("undead") ? "schaduw"
    : r.fire >= 75 ? "vuur"
    : r.frost >= 50 ? "ijs"
    : t.includes("construct") || t.includes("stone-skin") ? "steen"
    : t.includes("venom") || t.includes("amorphous") ? "gif"
    : s.taxonomy.domain === "fey" || t.includes("bark") ? "woud"
    : undefined;
  return { van, ...(tint ? { tint } : {}), maat };
}

/** de sleutel van een bestiary-soort in content.wezens */
export const bestiarySleutel = (id: string) => `b-${id}`;

function bouw(): { content: Content; groepen: Groep[] } {
  const wezens: Record<string, WezenDef> = { ...standaardContent.wezens };
  const perGroep: Record<string, string[]> = { heldenbord: Object.keys(standaardContent.wezens).filter((k) => standaardContent.wezens[k]!.kant === "kwaad") };
  const soorten = Object.entries(standardBestiary.species).sort(([, a], [, b]) => a.level - b.level || a.name.localeCompare(b.name));
  for (const [id, s] of soorten) {
    const { def } = toHeldenbord(s, standardBestiary, standaardContent);
    const k = bestiarySleutel(id);
    const wapen = def.wapen && { ...def.wapen, naam: bestiaryAttacksNl[def.wapen.naam] ?? def.wapen.naam };
    wezens[k] = { ...def, ...(wapen ? { wapen } : {}), naam: bestiaryNamesNl[id] ?? s.name, beeld: beeldVoor(id, s), bestiarium: id };
    (perGroep[groepVan(s)] ??= []).push(k);
  }
  const groepen = Object.keys(GROEP_NAMEN).filter((g) => perGroep[g]?.length).map((g) => ({ id: g, naam: GROEP_NAMEN[g]!, soorten: perGroep[g]! }));
  return { content: { ...standaardContent, wezens }, groepen };
}

const gebouwd = bouw();
/** de standaardcontent plus alle soorten uit de bestiary */
export const contentMetBestiary: Content = gebouwd.content;
export const GROEPEN: Groep[] = gebouwd.groepen;
