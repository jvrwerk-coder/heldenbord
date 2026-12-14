/**
 * Is dit gevecht haalbaar? De engine speelt het gevecht onzichtbaar een paar honderd keer na,
 * met de echte regels: helden en familiars spelen eenvoudig maar verstandig, monsters zoals altijd
 * (woede + toeval). Daaruit komt een winkans, hoeveel leven het kost en een label in gewone taal.
 * Raakt de echte stand nooit aan (werkt op kopieën met een eigen seed).
 */
import type { Content, GameState, Wezen } from "./model.ts";
import { beginGevecht, beurtKlaar, doeActie, drinkGordel, kanActie, monsterBeurt, plaatsMonster, zoek } from "./spel.ts";
import { levend, waarde } from "./waarden.ts";

export type Zwaarte = "makkelijk" | "leuk" | "spannend" | "zwaar" | "te zwaar";

export interface Inschatting {
  /** kans dat de helden winnen, 0–1 */
  winkans: number;
  /** gemiddeld deel van het leven van de groep dat het kost, 0–1 */
  verlies: number;
  /** gemiddeld aantal gevallen helden en familiars */
  gevallen: number;
  rondes: number;
  zwaarte: Zwaarte;
  /** korte uitleg zonder getallen, voor op het scherm */
  uitleg: string;
}

const MAX_RONDES = 25;

/** hoe vaak naspelen: genoeg voor een rustige inschatting, snel genoeg om bij elke kaart te tonen */
export const NASPELEN = 120;

export function schatGevecht(s: GameState, c: Content, keer = NASPELEN): Inschatting | null {
  if (!s.wezens.some((w) => w.kant === "kwaad" && levend(w))) return null;
  // zonder logboek kopiëren: dat scheelt veel werk
  const basis = JSON.stringify({ ...s, log: [] });
  let gewonnen = 0, verlies = 0, gevallen = 0, rondes = 0;
  for (let i = 0; i < keer; i++) {
    const k = JSON.parse(basis) as GameState;
    if (k.fase === "tussen") beginGevecht(k, c); // tussen de gevechten: schat het gevecht dat klaarstaat
    k.rng = (s.rng ^ Math.imul(i + 1, 0x9e3779b1)) | 0;
    const r = speelUit(k, c);
    if (r.gewonnen) gewonnen++;
    verlies += r.verlies;
    gevallen += r.gevallen;
    rondes += r.rondes;
  }
  const winkans = gewonnen / keer;
  const v = verlies / keer;
  const g = gevallen / keer;
  const zwaarte = noem(winkans, v, g);
  return { winkans, verlies: v, gevallen: g, rondes: rondes / keer, zwaarte, uitleg: leg(zwaarte, winkans, v, g) };
}

/** inschatting als dit monster erbij komt (de stand zelf blijft gelijk) */
export function schatMetErbij(s: GameState, c: Content, soort: string, keer = NASPELEN): Inschatting | null {
  const k = JSON.parse(JSON.stringify({ ...s, log: [] })) as GameState;
  if (!plaatsMonster(k, c, soort).ok) return null;
  return schatGevecht(k, c, keer);
}

/** de grenzen; "leuk" = winnen, maar het kost wat en meestal valt er niemand */
function noem(winkans: number, verlies: number, gevallen: number): Zwaarte {
  if (winkans < 0.35) return "te zwaar";
  if (winkans < 0.65) return "zwaar";
  if (winkans < 0.9 || gevallen >= 1) return "spannend";
  return verlies < 0.2 ? "makkelijk" : "leuk";
}

function leg(z: Zwaarte, winkans: number, verlies: number, gevallen: number): string {
  const kost = verlies < 0.2 ? "kost bijna niets" : verlies < 0.45 ? "kost wat leven" : "kost flink wat leven";
  switch (z) {
    case "makkelijk": return `Helden winnen vrijwel altijd; het ${kost}.`;
    case "leuk": return `Helden winnen bijna altijd, maar het ${kost}.`;
    case "spannend": return `Meestal winnen de helden${gevallen >= 0.5 ? ", vaak valt er iemand" : ""}.`;
    case "zwaar": return winkans >= 0.5 ? "Kantje boord: net zo goed winst als verlies." : "Vaker verlies dan winst.";
    case "te zwaar": return "De helden verliezen bijna altijd.";
  }
}

// ---------------------------------------------------------------- een gevecht uitspelen
function speelUit(s: GameState, c: Content): { gewonnen: boolean; verlies: number; gevallen: number; rondes: number } {
  const goed = s.wezens.filter((w) => w.kant === "goed");
  const max = goed.reduce((n, w) => n + waarde(w, "leven", c), 0);
  const voor = goed.reduce((n, w) => n + w.nu.leven, 0);
  const start = s.ronde;
  let stappen = 0;
  while (stappen++ < 3000 && s.ronde - start < MAX_RONDES) {
    if (!s.wezens.some((w) => w.kant === "kwaad" && levend(w))) break;
    if (!s.wezens.some((w) => w.kant === "goed" && levend(w))) break;
    const w = zoek(s, s.beurt);
    if (!w) { beurtKlaar(s, c); continue; }
    if (w.kant === "kwaad") {
      if (!monsterBeurt(s, c, w.id).ok) beurtKlaar(s, c);
    } else {
      heldenzet(s, c, w);
      if (s.beurt === w.id) beurtKlaar(s, c);
    }
  }
  const na = goed.reduce((n, w) => n + Math.max(0, w.nu.leven), 0);
  return {
    gewonnen: !s.wezens.some((w) => w.kant === "kwaad" && levend(w)) && s.wezens.some((w) => w.kant === "goed" && levend(w)),
    verlies: max ? Math.max(0, voor - na) / max : 0,
    gevallen: goed.filter((w) => !levend(w)).length,
    rondes: s.ronde - start,
  };
}

/** wat een redelijke speler doet: drinken als het nodig is, een vriend genezen, anders het zwakste monster aanpakken */
function heldenzet(s: GameState, c: Content, h: Wezen): void {
  // drinken mag altijd en kost geen actie
  if (h.nu.leven <= waarde(h, "leven", c) / 3) {
    const vak = h.gordel.findIndex((soort) => soort && c.voorwerpen[soort]?.gebruik?.stappen.some((st) => st.soort === "herstel" && st.bron === "leven") && h.rugzak.some((x) => x.item === soort));
    if (vak >= 0) drinkGordel(s, c, h.id, vak);
  }
  const kan = h.acties.filter((a) => kanActie(s, c, h.id, a).ok);
  if (!kan.length) return;
  const vrienden = s.wezens.filter((w) => w.kant === h.kant && levend(w));
  const zwak = vrienden.filter((w) => w.nu.leven <= waarde(w, "leven", c) * 0.4).sort((a, b) => a.nu.leven - b.nu.leven)[0];
  const geneest = kan.find((a) => c.acties[a]!.doel !== "vijand" && c.acties[a]!.stappen.some((st) => st.soort === "herstel" && st.bron === "leven"));
  if (zwak && geneest && doeActie(s, c, h.id, geneest, zwak.id).ok) return;
  const vijanden = s.wezens.filter((w) => w.kant !== h.kant && levend(w)).sort((a, b) => a.nu.leven - b.nu.leven);
  if (!vijanden.length) return;
  const doel = vijanden[0]!;
  const spreuk = kan.find((a) => c.acties[a]!.spreuk && c.acties[a]!.doel === "vijand");
  for (const a of [spreuk, kan.includes("aanval") ? "aanval" : undefined, ...kan]) {
    if (!a || c.acties[a]!.doel === "vriend") continue;
    if (doeActie(s, c, h.id, a, c.acties[a]!.doel === "vijand" || c.acties[a]!.doel === "ieder" ? doel.id : undefined).ok) return;
  }
}
