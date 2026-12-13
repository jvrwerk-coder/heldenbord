/**
 * De beeldbank: één plek die weet welke beelden er zijn.
 *
 * Elk beeld heeft een sleutel "soort/naam" (wezen/trol, icoon/zwaard, fles/leven1, sfeer/perkament).
 * Per sleutel zoekt de app op volgorde:
 *   1. een echt plaatje in src/beeld/img/<soort>/<naam>.webp (of .png/.jpg): zet het daar neer en het staat overal;
 *   2. de getekende SVG (lijn-icoon, silhouet of fles) die er nu al is;
 *   3. een terugval per soort, zodat er nooit een gat valt.
 * Content verwijst naar een sleutel plus een variant (tint, maat, spiegel, teken), zie BeeldRef in de engine.
 */
import type { BeeldRef, BeeldVariant } from "@heldenbord/engine";
import lijnen from "./svg-lijnen.json";
import flessen from "./svg-flessen.json";

export type Soort = "wezen" | "icoon" | "fles" | "sfeer";

const ICOON = lijnen.icoon as Record<string, string>;
const SIL = lijnen.sil as Record<string, string>;
const FLES = flessen as Record<string, string>;

/** alle echte plaatjes, door Vite bij het bouwen gevonden */
const BESTANDEN = import.meta.glob("./img/**/*.{webp,png,jpg}", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const PLAATJE: Record<string, string> = {};
for (const [pad, url] of Object.entries(BESTANDEN)) {
  const m = pad.match(/^\.\/img\/(.+)\.(webp|png|jpg)$/);
  if (m) PLAATJE[m[1]!] = url;
}

const TERUGVAL: Record<Soort, string> = { wezen: "wezen/trol", icoon: "icoon/d20", fles: "fles/leven1", sfeer: "" };

/** een verwijzing altijd als volledige variant */
export function variant(r: BeeldRef | undefined, standaard = "icoon/d20"): BeeldVariant {
  if (!r) return { van: standaard };
  return typeof r === "string" ? { van: r } : r;
}

export function soortVan(sleutel: string): Soort {
  return (sleutel.split("/")[0] as Soort) ?? "icoon";
}

export type Bron =
  | { vorm: "plaatje"; url: string }
  | { vorm: "lijn"; d: string }
  | { vorm: "silhouet"; d: string }
  | { vorm: "fles"; svg: string }
  | { vorm: "niets" };

/** wat er voor deze sleutel te tekenen is (echt plaatje gaat voor) */
export function bron(sleutel: string, diep = 0): Bron {
  if (PLAATJE[sleutel]) return { vorm: "plaatje", url: PLAATJE[sleutel]! };
  const [soort, naam = ""] = sleutel.split("/") as [Soort, string];
  if (soort === "icoon" && ICOON[naam]) return { vorm: "lijn", d: ICOON[naam]! };
  if (soort === "wezen" && SIL[naam]) return { vorm: "silhouet", d: SIL[naam]! };
  if (soort === "fles" && FLES[naam]) return { vorm: "fles", svg: FLES[naam]! };
  const t = TERUGVAL[soort];
  return t && t !== sleutel && diep < 2 ? bron(t, diep + 1) : { vorm: "niets" };
}

export const heeftPlaatje = (sleutel: string) => !!PLAATJE[sleutel];
export const plaatjeUrl = (sleutel: string): string | undefined => PLAATJE[sleutel];

/** alle basisbeelden die er nu zijn (voor het beeldenoverzicht) */
export function alleSleutels(): string[] {
  const s = new Set<string>([
    ...Object.keys(ICOON).map((n) => `icoon/${n}`),
    ...Object.keys(SIL).map((n) => `wezen/${n}`),
    ...Object.keys(FLES).map((n) => `fles/${n}`),
    ...Object.keys(PLAATJE),
  ]);
  return [...s].sort();
}
