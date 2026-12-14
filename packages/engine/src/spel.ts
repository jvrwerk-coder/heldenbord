/**
 * Een encounter: beurten, acties, spreuken, dranken, effecten, schade, buit en XP.
 * Alle functies werken op een GameState (de app geeft een kopie mee, zodat Terug kan).
 * Harde regels (CLAUDE.md §5.14): één actie per beurt, geen spreuk zonder mana,
 * een volle rugzak weigert. Worpen zijn onzichtbaar: het log noemt alleen de uitkomst.
 */
import type {
  ActieDef, BuitBron, Terugblik, Content, Doel, GameState, Hulpbron, LogInput, Slot, Stap, Wezen,
} from "./model.ts";
import { gooi, rnd, schud } from "./rng.ts";
import { lijstenVoorWezen, trekAanroep } from "./buitlijsten.ts";
import { legIn, past, vrijeVakken } from "./rugzak.ts";
import { MEESTER, groepsniveau, heeft, isHard, isHeld, levend, stat, waarde, wapen, wapenSchade } from "./waarden.ts";

export type Uitkomst = { ok: true } | { ok: false; reden: string };
const OK: Uitkomst = { ok: true };
const nee = (reden: string): Uitkomst => ({ ok: false, reden });

export const MAX_NIVEAU = 10;
/** na een hard effect: zoveel rondes weerstand (§5.5) */
const WEERSTAND = 2;

// ---------------------------------------------------------------- hulpjes
export function log(s: GameState, e: LogInput): void {
  s.log.push({ ...e, ronde: s.ronde } as GameState["log"][number]);
}
export function zoek(s: GameState, id: string | null | undefined): Wezen | undefined {
  return id ? s.wezens.find((w) => w.id === id) : undefined;
}
export const helden = (s: GameState) => s.wezens.filter(isHeld);

// ---------------------------------------------------------------- effecten
export function voegEffectToe(s: GameState, c: Content, w: Wezen, fx: string, src: string | null, duur?: number): boolean {
  const d = c.effecten[fx];
  if (!d) return false;
  if (d.hard && heeft(w, "weerstand", c)) {
    log(s, { t: "weerstand", wie: w.naam, fx: d.naam });
    return false;
  }
  const regel = d.stapel ?? "ververs";
  const eigenBeurt = d.duur === "eigenBeurt";
  const left = eigenBeurt ? null : (duur ?? (typeof d.duur === "number" ? d.duur : null));
  const bestaand = w.fx.find((a) => a.fx === fx && a.src === src);
  if (bestaand && regel !== "stapel") {
    if (regel === "ververs") {
      bestaand.left = left;
      if (!d.verborgen) log(s, { t: "ververst", wie: w.naam, fx: d.naam });
    }
    return true;
  }
  w.fx.push({ fx, src, left, ...(eigenBeurt ? { totEigenBeurt: true } : {}) });
  if (!d.verborgen) log(s, { t: "effect", wie: w.naam, fx: d.naam, duur: left });
  return true;
}

/** haal effecten weg; een weggehaald hard effect geeft weerstand */
export function haalEffectWeg(s: GameState, c: Content, w: Wezen, pas: (fx: string, src: string | null) => boolean, stil = false): void {
  const weg = w.fx.filter((a) => pas(a.fx, a.src));
  if (!weg.length) return;
  w.fx = w.fx.filter((a) => !weg.includes(a));
  for (const a of weg) {
    const d = c.effecten[a.fx];
    if (!d) continue;
    if (!stil && !d.verborgen) log(s, { t: "weggehaald", wie: w.naam, fx: d.naam });
    if (d.hard) voegEffectToe(s, c, w, "weerstand", null, WEERSTAND);
  }
  begrens(w, c);
}

/** huidige leven en mana nooit boven het (berekende) maximum */
function begrens(w: Wezen, c: Content): void {
  for (const k of ["leven", "mana"] as const) w.nu[k] = Math.min(w.nu[k], waarde(w, k, c));
}

// ---------------------------------------------------------------- wezens maken
function maakWezen(s: GameState, c: Content, soort: string, extra: Partial<Wezen> = {}): Wezen {
  const d = c.wezens[soort];
  if (!d) throw new Error(`Onbekend wezen: ${soort}`);
  const w: Wezen = {
    id: `w${s.teller++}`,
    soort,
    naam: d.naam,
    kant: d.kant,
    klasse: d.klasse,
    beeld: d.beeld,
    basis: { ...d.basis },
    nu: { leven: 0, mana: 0 },
    fx: [],
    acties: [...(d.acties ?? ["aanval"])],
    wapen: d.wapen ? { ...d.wapen } : undefined,
    slots: {},
    rugzak: [],
    gordel: [...(d.gordel ?? [null, null, null, null])],
    beloning: d.beloning ? { ...d.beloning, voorwerpen: [...d.beloning.voorwerpen] } : null,
    nr: s.teller++,
    talenten: {},
    treffers: {},
    upg: {},
    recent: [],
    ...extra,
  };
  for (const fx of d.aard ?? []) w.fx.push({ fx, src: "aard", left: null });
  for (const [slot, item] of Object.entries(d.slots ?? {})) {
    w.slots[slot as Slot] = item;
    const fx = c.voorwerpen[item!]?.fx;
    if (fx) w.fx.push({ fx, src: `slot:${slot}`, left: null });
  }
  for (const item of d.rugzak ?? []) legIn(s, w, c, item);
  w.nu = { leven: waarde(w, "leven", c), mana: waarde(w, "mana", c) };
  return w;
}

export interface Ploeglid {
  soort: string;
  /** index in de ploeg van de held die deze familiar volgt */
  baas?: number;
}

/** een nieuw spel met een ploeg helden; seed maakt het herhaalbaar */
export function nieuwSpel(c: Content, ploeg: Ploeglid[], seed = 1): GameState {
  const s: GameState = {
    wezens: [], ronde: 1, volgorde: [], beurt: null, gedaan: false, goud: 0, tempo: 1,
    afstanden: true, grond: [], log: [], rng: seed | 0, teller: 1,
  };
  const ids: string[] = [];
  for (const lid of ploeg) {
    const baas = lid.baas != null ? ids[lid.baas] : undefined;
    const w = maakWezen(s, c, lid.soort, baas ? { baas } : { niveau: 1, xp: 0, open: 0, aanbod: null });
    s.wezens.push(w);
    ids.push(w.id);
  }
  log(s, { t: "start" });
  startRonde(s, c);
  return s;
}

// ---------------------------------------------------------------- beurten
/** volgorde van een ronde: aanvalssnelheid, hoogste eerst; gelijk = helden eerst, dan binnenkomst */
export function sorteer(s: GameState, c: Content, ids: string[]): string[] {
  const sleutel = (id: string) => {
    const w = zoek(s, id)!;
    return [waarde(w, "aanvalssnelheid", c), w.kant === "goed" ? 1 : 0, -w.nr];
  };
  return [...ids].sort((a, b) => {
    const [x, y] = [sleutel(a), sleutel(b)];
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i]! - x[i]!;
    return 0;
  });
}

function startRonde(s: GameState, c: Content): void {
  // verslagen monsters gaan van tafel aan het begin van een nieuwe ronde
  s.wezens = s.wezens.filter((w) => w.kant === "goed" || levend(w));
  s.volgorde = sorteer(s, c, s.wezens.filter(levend).map((w) => w.id));
  s.beurt = null;
  volgende(s, c);
}

/** naar de volgende in de volgorde; een bevroren of verdoofd wezen slaat over */
export function volgende(s: GameState, c: Content): void {
  // alle helden verslagen: het gevecht is voorbij, niemand is meer aan de beurt (anders draaien de monsters eindeloos door)
  if (s.fase === "tussen") { s.beurt = null; return; }
  if (verloren(s)) {
    if (s.beurt !== null || s.log[s.log.length - 1]?.t !== "verloren") log(s, { t: "verloren" });
    s.beurt = null;
    return;
  }
  // alle monsters verslagen: gewonnen, niemand meer aan de beurt; de spelers gaan naar het venster tussen de gevechten
  if (gewonnen(s)) {
    if (s.beurt !== null || s.log[s.log.length - 1]?.t !== "gewonnen") log(s, { t: "gewonnen" });
    s.beurt = null;
    return;
  }
  for (let veilig = 0; veilig < 200; veilig++) {
    const start = s.beurt ? s.volgorde.indexOf(s.beurt) + 1 : 0;
    let gevonden = false;
    for (let i = start; i < s.volgorde.length; i++) {
      const w = zoek(s, s.volgorde[i]);
      if (!w || !levend(w)) continue;
      s.beurt = w.id;
      beginBeurt(s, c, w);
      if (isHard(w, c)) {
        log(s, { t: "kanNiet", wie: w.naam });
        continue;
      }
      gevonden = true;
      break;
    }
    if (gevonden) return;
    if (!s.wezens.some(levend)) {
      s.beurt = null;
      return;
    }
    eindeRonde(s, c);
    s.volgorde = sorteer(s, c, s.wezens.filter(levend).map((w) => w.id));
    s.beurt = null;
  }
}

/** zijn er monsters verslagen en staat er geen meer overeind, terwijl er nog een held staat? */
export function gewonnen(s: GameState): boolean {
  if (s.fase === "tussen") return false;
  const kwaad = s.wezens.filter((w) => w.kant === "kwaad");
  return kwaad.length > 0 && !kwaad.some(levend) && s.wezens.some((w) => w.kant === "goed" && levend(w));
}

/** zijn alle helden en familiars verslagen? (en waren er wel) */
export function verloren(s: GameState): boolean {
  const goed = s.wezens.filter((w) => w.kant === "goed");
  return goed.length > 0 && !goed.some(levend);
}

function beginBeurt(s: GameState, c: Content, w: Wezen): void {
  s.gedaan = false;
  haalEffectWeg(s, c, w, (fx) => !!w.fx.find((a) => a.fx === fx && a.totEigenBeurt), true);
  w.fx = w.fx.filter((a) => !a.totEigenBeurt);
  const max = waarde(w, "mana", c);
  if (max > 0 && s.ronde > 1) w.nu.mana = Math.min(max, w.nu.mana + 1);
}

/** rondetick: vergif, duur −1, verlopen effecten weg (hard → weerstand), nieuwe ronde */
function eindeRonde(s: GameState, c: Content): void {
  for (const w of s.wezens) {
    if (!levend(w)) continue;
    for (const [id, n] of Object.entries(w.woede ?? {})) {
      const rest = Math.floor(n * WOEDE_VERVAL);
      if (rest > 0) w.woede![id] = rest;
      else delete w.woede![id];
    }
    for (const a of [...w.fx]) {
      const n = c.effecten[a.fx]?.tick;
      if (n) raak(s, c, w, n, c.effecten[a.fx]!.naam, undefined, true);
    }
    for (const a of w.fx) if (a.left != null) a.left--;
    const op = w.fx.filter((a) => a.left != null && a.left <= 0);
    w.fx = w.fx.filter((a) => !op.includes(a));
    for (const a of op) {
      const d = c.effecten[a.fx]!;
      if (!d.verborgen) log(s, { t: "voorbij", wie: w.naam, fx: d.naam });
      if (d.hard) voegEffectToe(s, c, w, "weerstand", null, WEERSTAND);
    }
    begrens(w, c);
  }
  s.ronde++;
  s.wezens = s.wezens.filter((w) => w.kant === "goed" || levend(w));
  log(s, { t: "ronde" });
}

export function beurtKlaar(s: GameState, c: Content): Uitkomst {
  volgende(s, c);
  return OK;
}

// ---------------------------------------------------------------- schade en herstel
export function raak(s: GameState, c: Content, t: Wezen, n: number, reden: string, bron?: Wezen, zonderReductie = false): void {
  if (!levend(t)) return;
  const red = zonderReductie ? 0 : stat(t, "reductie", c).v;
  const dmg = Math.max(1, Math.round(n * (1 - red)));
  t.nu.leven = Math.max(0, t.nu.leven - dmg);
  log(s, { t: "schade", wie: t.naam, n: dmg, reden });
  if (bron && bron.kant !== t.kant) wordBoos(t, bron, dmg);
  if (!levend(t)) verslagen(s, c, t, bron);
}

export function herstel(s: GameState, c: Content, t: Wezen, bron: Hulpbron, n: number): void {
  const max = waarde(t, bron, c);
  const van = t.nu[bron];
  t.nu[bron] = Math.min(max, van + n);
  log(s, { t: "herstel", wie: t.naam, bron, van, naar: t.nu[bron] });
}

function verslagen(s: GameState, c: Content, t: Wezen, bron?: Wezen): void {
  log(s, { t: "verslagen", wie: t.naam });
  if (t.kant !== "kwaad" || !t.beloning) return;
  const b = t.beloning;
  t.beloning = null;
  // XP naar wie de laatste klap gaf; bij een familiar naar zijn baas
  const krijger = bron?.baas ? zoek(s, bron.baas) : bron;
  if (krijger && isHeld(krijger)) geefXp(s, c, krijger, b.xp, `${t.naam} verslagen`);
  // de buit gaat in de pot; getrokken en verdeeld wordt pas aan het einde van het gevecht
  // welke lijsten: berekend uit het monster (soort, spreuken, wapen, sterkte), tenzij de beloning ze zelf noemt
  (s.buitPot ??= []).push({ van: t.naam, goud: b.goud, voorwerpen: [...b.voorwerpen], lijsten: lijstenVoorWezen(c, { ...t, beloning: b }) });
}

/**
 * Buit geven uit een bron: vaste goud en voorwerpen plus de leveled lists, op het groepsniveau.
 * Goud naar de groep; de voorwerpen liggen klaar (s.grond) en de spelers tikken aan wie wat krijgt (het buitscherm).
 * Gebruikt bij het einde van een gevecht; ook bruikbaar voor een beloning of een kist (docs/loot.md §6.3).
 */
export function geefBuit(s: GameState, c: Content, bron: BuitBron): void {
  let goud = bron.goud ?? 0;
  const voorwerpen = [...(bron.voorwerpen ?? [])];
  const niveau = groepsniveau(s);
  for (const a of bron.lijsten ?? []) {
    const tr = trekAanroep(() => rnd(s), c, a, niveau);
    goud += tr.goud;
    voorwerpen.push(...tr.items);
  }
  if (!goud && !voorwerpen.length) return;
  s.goud += goud;
  log(s, { t: "buit", van: bron.van, goud, voorwerpen: voorwerpen.map((v) => c.voorwerpen[v]?.naam ?? v) });
  s.grond.push(...voorwerpen);
}

/** de buit die nog klaarligt verdelen: elk voorwerp naar de held met de meeste ruimte; wat nergens past, blijft liggen */
export function verdeelGrond(s: GameState, c: Content): Uitkomst {
  if (!s.grond.length) return nee("Er ligt niets.");
  const blijft: string[] = [];
  for (const item of s.grond) {
    const aan = helden(s).sort((x, y) => vrijeVakken(y, c) - vrijeVakken(x, c)).find((h) => legIn(s, h, c, item));
    if (aan) log(s, { t: "geeft", wie: "De buit", aan: aan.naam, voorwerp: c.voorwerpen[item]?.naam ?? item });
    else blijft.push(item);
  }
  s.grond = blijft;
  return OK;
}

/** alle buit uit de pot trekken en verdelen (bij het einde van het gevecht) */
export function verdeelBuit(s: GameState, c: Content): void {
  const pot = s.buitPot ?? [];
  s.buitPot = [];
  for (const bron of pot) geefBuit(s, c, bron);
}

// ---------------------------------------------------------------- aanval
/** d20 + kracht ≥ 10 + verdediging (of een 20). Voordeel/nadeel = twee keer gooien. Onzichtbaar. */
function aanval(s: GameState, c: Content, a: Wezen, t: Wezen): void {
  const wp = wapen(a, c);
  const melee = !wp.bereik;
  const voordeel = !!a.upg.adv;
  const nadeel = melee && heeft(t, "uitwijken", c);
  const twee = voordeel !== nadeel;
  const w1 = gooi(s);
  const w2 = twee ? gooi(s) : w1;
  const worp = !twee ? w1 : voordeel ? Math.max(w1, w2) : Math.min(w1, w2);
  const kracht = waarde(a, "kracht", c);
  const nodig = 10 + waarde(t, "verdediging", c);
  const lukt = (r: number) => r === 20 || r + kracht >= nodig;
  if (!lukt(worp)) {
    if (nadeel && !voordeel && lukt(Math.max(w1, w2))) log(s, { t: "ontwijkt", wie: t.naam, van: a.naam });
    else log(s, { t: "mis", wie: a.naam, doel: t.naam, wapen: wp.naam });
    return;
  }
  const superworp = worp === 20;
  log(s, { t: "raak", wie: a.naam, doel: t.naam, wapen: wp.naam, superworp });
  if (wp.id) {
    const n = (a.treffers[wp.id] = (a.treffers[wp.id] ?? 0) + 1);
    if (n === MEESTER) log(s, { t: "meester", wie: a.naam, wapen: wp.naam });
  }
  raak(s, c, t, wapenSchade(a, c) * (superworp ? 2 : 1), `${a.naam}: ${wp.naam}`, a);
}

function voerStappenUit(s: GameState, c: Content, a: Wezen, stappen: Stap[], t: Wezen | undefined, naam: string): void {
  for (const st of stappen) {
    const doel = t ?? a;
    switch (st.soort) {
      case "aanval":
        if (t) aanval(s, c, a, t);
        break;
      case "schade":
        raak(s, c, doel, st.upg && a.upg[st.upg.sleutel] ? (st.upg.n ?? st.n) : st.n, `${a.naam}: ${naam}`, a);
        break;
      case "herstel":
        if (levend(doel) || st.bron === "leven") herstel(s, c, doel, st.bron, st.upg && a.upg[st.upg.sleutel] ? (st.upg.n ?? st.n) : st.n);
        break;
      case "effect": {
        const wie = st.opZelf ? a : doel;
        if (levend(wie)) voegEffectToe(s, c, wie, st.fx, null, st.upg && a.upg[st.upg.sleutel] ? (st.upg.duur ?? st.duur) : st.duur);
        break;
      }
      case "weghalen":
        haalEffectWeg(s, c, doel, (fx) => fx === st.fx || (!!st.toestand && c.effecten[fx]?.toestand === st.toestand));
        break;
      case "tekst":
        log(s, { t: "tekst", wie: a.naam, tekst: st.tekst });
        break;
    }
    if (t && !levend(t) && st.soort !== "herstel") break;
  }
}

function doelKlopt(s: GameState, a: Wezen, soort: Doel, t: Wezen | undefined): string | null {
  if (soort === "geen" || soort === "zelf") return null;
  if (!t) return "Kies eerst een doelwit.";
  if (soort === "vijand" && t.kant === a.kant) return `${t.naam} is geen vijand.`;
  if (soort === "vriend" && t.kant !== a.kant) return `${t.naam} is geen vriend.`;
  return null;
}

// ---------------------------------------------------------------- acties
export function actieDef(c: Content, id: string): ActieDef | undefined {
  return c.acties[id];
}

/** kan dit wezen deze actie nu doen? (zonder doelwit te controleren) */
export function kanActie(s: GameState, c: Content, wie: string, actie: string): Uitkomst {
  const w = zoek(s, wie);
  const d = c.acties[actie];
  if (!w || !d) return nee("Die actie bestaat niet.");
  if (!levend(w)) return nee(`${w.naam} is verslagen.`);
  if (s.beurt !== w.id) return nee(`${w.naam} is niet aan de beurt.`);
  if (s.gedaan) return nee(`${w.naam} heeft deze beurt al iets gedaan.`);
  if (isHard(w, c)) return nee(`${w.naam} kan zich niet bewegen.`);
  if (!w.acties.includes(actie)) return nee(`${w.naam} kent ${d.naam} niet.`);
  if ((d.kost ?? 0) > w.nu.mana) return nee(`Te weinig mana voor ${d.naam}.`);
  return OK;
}

export function doeActie(s: GameState, c: Content, wie: string, actie: string, doelId?: string): Uitkomst {
  const mag = kanActie(s, c, wie, actie);
  if (!mag.ok) return mag;
  const a = zoek(s, wie)!;
  const d = c.acties[actie]!;
  const t = d.doel === "zelf" ? a : zoek(s, doelId);
  const fout = doelKlopt(s, a, d.doel, t);
  if (fout) return nee(fout);
  if (t && !levend(t) && d.doel === "vijand") return nee(`${t.naam} is al verslagen.`);
  if (t && t.kant !== a.kant) wordBoos(t, a, WOEDE_AANVAL);
  a.nu.mana -= d.kost ?? 0;
  if (d.spreuk) {
    log(s, { t: "spreekt", wie: a.naam, actie: d.naam, doel: t && t !== a ? t.naam : undefined });
    a.recent = [actie, ...a.recent.filter((x) => x !== actie)].slice(0, 4);
  }
  voerStappenUit(s, c, a, d.stappen, d.doel === "geen" ? undefined : t, d.naam);
  const opAfstand = d.afstand || (d.stappen.some((st) => st.soort === "aanval") && !!wapen(a, c).bereik);
  if (opAfstand && levend(a)) voegEffectToe(s, c, a, "uitwijken", null);
  s.gedaan = true;
  if (a.kant === "kwaad") volgende(s, c);
  return OK;
}

/** wat een monster deze beurt van plan is: een spreuk waar hij mana voor heeft, anders aanvallen */
export function intentie(c: Content, w: Wezen): string {
  for (const id of w.acties) {
    const d = c.acties[id];
    if (d?.spreuk && (d.kost ?? 0) <= w.nu.mana && (d.doel === "vijand" || d.doel === "ieder")) return id;
  }
  return w.acties.includes("aanval") ? "aanval" : (w.acties[0] ?? "aanval");
}

// ---------------------------------------------------------------- doelwit van een monster
/** woede: aangevallen worden telt, geraakt worden telt per punt schade erbij */
const WOEDE_AANVAL = 3;
/** aan het eind van elke ronde blijft de helft over: oude ruzies zakken weg */
const WOEDE_VERVAL = 0.5;
/** een flink gewonde tegenstander (≤ 1/3 leven) trekt extra: monsters ruiken zwakte */
const GEWOND = 2;

function wordBoos(t: Wezen, op: Wezen, n: number): void {
  // wie slaat, krijgt het terug: ook een familiar trekt zelf de woede
  t.woede ??= {};
  t.woede[op.id] = (t.woede[op.id] ?? 0) + n;
}

/** gewicht per mogelijk doelwit: 1 + woede + gewond; daarna gewogen loten (onzichtbaar, met de spel-rng) */
export function doelwitKansen(s: GameState, c: Content, m: Wezen): { id: string; gewicht: number }[] {
  return s.wezens
    .filter((w) => w.kant !== m.kant && levend(w))
    .map((w) => {
      const gewond = w.nu.leven <= waarde(w, "leven", c) / 3 ? GEWOND : 0;
      return { id: w.id, gewicht: 1 + (m.woede?.[w.id] ?? 0) + gewond };
    });
}

/** kiest wie het monster aanvalt: meestal wie hem het hardst dwarszat, soms iemand anders */
export function kiesDoelwit(s: GameState, c: Content, m: Wezen): string | null {
  const kansen = doelwitKansen(s, c, m);
  if (!kansen.length) return null;
  const som = kansen.reduce((n, k) => n + k.gewicht, 0);
  let r = rnd(s) * som;
  for (const k of kansen) {
    r -= k.gewicht;
    if (r < 0) return k.id;
  }
  return kansen[kansen.length - 1]!.id;
}

/**
 * monsterbeurt. Zonder doelId kiest de engine zelf (kiesDoelwit); null = hij kan niemand raken
 * (de spelleider kan dat nog steeds zeggen). CLAUDE.md §5.14.
 */
export function monsterBeurt(s: GameState, c: Content, wie: string, doelId?: string | null): Uitkomst {
  const m = zoek(s, wie);
  if (!m || m.kant !== "kwaad" || s.beurt !== m.id) return nee("Dit monster is niet aan de beurt.");
  if (doelId === undefined) {
    doelId = kiesDoelwit(s, c, m);
    const boosste = Object.entries(m.woede ?? {}).sort((a, b) => b[1] - a[1])[0];
    if (doelId && boosste && boosste[0] === doelId && boosste[1] >= WOEDE_AANVAL) log(s, { t: "boos", wie: m.naam, op: zoek(s, doelId)!.naam });
  }
  if (!doelId) {
    log(s, { t: "niemand", wie: m.naam });
    volgende(s, c);
    return OK;
  }
  const r = doeActie(s, c, wie, intentie(c, m), doelId);
  if (!r.ok) volgende(s, c);
  return r;
}

// ---------------------------------------------------------------- XP en niveaus
export const nodigXp = (s: GameState, w: Wezen) => Math.round(10 * (w.niveau ?? 1) * s.tempo);

export function geefXp(s: GameState, c: Content, w: Wezen, n: number, reden: string): void {
  if (!isHeld(w)) return;
  w.xp = (w.xp ?? 0) + n;
  log(s, { t: "xp", wie: w.naam, n, reden });
  while ((w.niveau ?? 1) < MAX_NIVEAU && w.xp >= nodigXp(s, w)) {
    w.xp -= nodigXp(s, w);
    w.niveau = (w.niveau ?? 1) + 1;
    voegEffectToe(s, c, w, "niveau", `niveau${w.niveau}`);
    w.nu.leven += 1;
    w.open = (w.open ?? 0) + 1;
    log(s, { t: "niveau", wie: w.naam, niveau: w.niveau });
    for (const f of s.wezens.filter((f) => f.baas === w.id)) {
      voegEffectToe(s, c, f, "niveau", `baas${w.niveau}`);
      f.nu.leven += 1;
    }
  }
}

/** 3 willekeurige talentkaarten die passen bij klasse, maximum en voorwaarde */
export function biedTalenten(s: GameState, c: Content, wie: string): Uitkomst {
  const w = zoek(s, wie);
  if (!w || !(w.open ?? 0)) return nee("Er is geen talent te kiezen.");
  if (w.aanbod?.length) return OK;
  const pool = Object.entries(c.talenten)
    .filter(([id, t]) => (t.klasse === "alle" || t.klasse === w.klasse) && (w.talenten[id] ?? 0) < t.max)
    // een talent dat alleen een spreuk geeft die hij al kent (bv. uit een spreukenboek), heeft geen zin
    .filter(([, t]) => !t.geeft.every((g) => "actie" in g && w.acties.includes(g.actie)))
    .filter(([, t]) => (t.eis ?? []).every((e) =>
      "heeftActie" in e ? w.acties.includes(e.heeftActie) : s.wezens.some((f) => f.baas === w.id)))
    .map(([id]) => id);
  w.aanbod = schud(s, pool).slice(0, 3);
  return OK;
}

export function kiesTalent(s: GameState, c: Content, wie: string, talent: string): Uitkomst {
  const w = zoek(s, wie);
  const t = c.talenten[talent];
  if (!w || !t || !w.aanbod?.includes(talent)) return nee("Dit talent wordt niet aangeboden.");
  const n = (w.talenten[talent] = (w.talenten[talent] ?? 0) + 1);
  const src = `talent:${talent}:${n}`;
  for (const g of t.geeft) {
    if ("effect" in g) voegEffectToe(s, c, w, g.effect, src);
    else if ("actie" in g) { if (!w.acties.includes(g.actie)) w.acties.push(g.actie); }
    else if ("upgrade" in g) w.upg[g.upgrade] = true;
    else for (const f of s.wezens.filter((f) => f.baas === w.id)) voegEffectToe(s, c, f, g.familiarEffect, src);
  }
  const extraLeven = t.geeft.some((g) => "effect" in g && c.effecten[g.effect]?.mods?.some((m) => m.stat === "leven"));
  if (extraLeven) w.nu.leven = Math.min(waarde(w, "leven", c), w.nu.leven + 1);
  w.open = Math.max(0, (w.open ?? 1) - 1);
  w.aanbod = null;
  log(s, { t: "talent", wie: w.naam, talent: t.naam });
  return OK;
}

// ---------------------------------------------------------------- rugzak, uitrusting, gordel
function stukVan(w: Wezen, stukId: string) {
  return w.rugzak.find((x) => x.id === stukId);
}

/** drinken (op jezelf, mag altijd) of gooien (op een doelwit, kost je actie) */
export function gebruik(s: GameState, c: Content, wie: string, stukId: string, doelId?: string): Uitkomst {
  const w = zoek(s, wie);
  const stuk = w && stukVan(w, stukId);
  const d = stuk && c.voorwerpen[stuk.item];
  if (!w || !stuk || !d?.gebruik) return nee("Dit kun je niet gebruiken.");
  if (!levend(w)) return nee(`${w.naam} is verslagen.`);
  const g = d.gebruik;
  if (g.doel === "zelf") {
    w.rugzak = w.rugzak.filter((x) => x !== stuk);
    log(s, { t: "gebruikt", wie: w.naam, voorwerp: d.naam });
    voerStappenUit(s, c, w, g.stappen, w, d.naam);
    return OK;
  }
  if (s.beurt !== w.id) return nee(`${w.naam} is niet aan de beurt.`);
  if (s.gedaan) return nee(`${w.naam} heeft deze beurt al iets gedaan.`);
  const t = zoek(s, doelId);
  const fout = doelKlopt(s, w, g.doel, t);
  if (fout) return nee(fout);
  w.rugzak = w.rugzak.filter((x) => x !== stuk);
  log(s, { t: "gebruikt", wie: w.naam, voorwerp: d.naam, doel: t?.naam });
  voerStappenUit(s, c, w, g.stappen, t, d.naam);
  if (g.afstand && levend(w)) voegEffectToe(s, c, w, "uitwijken", null);
  s.gedaan = true;
  return OK;
}

/** een spreukenboek lezen (MM7): de spreuk erbij, het boek is op. Kost geen actie. */
export function leesBoek(s: GameState, c: Content, wie: string, stukId: string): Uitkomst {
  const w = zoek(s, wie);
  const stuk = w && stukVan(w, stukId);
  const d = stuk && c.voorwerpen[stuk.item];
  if (!w || !stuk || !d?.leert) return nee("Dat is geen spreukenboek.");
  const l = d.leert;
  const a = c.acties[l.actie];
  if (!a) return nee("Die spreuk bestaat niet.");
  if (!isHeld(w)) return nee(`${w.naam} kan geen boek lezen.`);
  if (l.klasse && w.klasse !== l.klasse) return nee(`${w.naam} kan dit boek niet lezen: alleen wie magie kent.`);
  if ((w.niveau ?? 1) < (l.niveau ?? 1)) return nee(`Nog te moeilijk voor ${w.naam}: vanaf niveau ${l.niveau}.`);
  if (w.acties.includes(l.actie)) return nee(`${w.naam} kent ${a.naam} al.`);
  w.acties.push(l.actie);
  w.rugzak = w.rugzak.filter((x) => x !== stuk);
  log(s, { t: "leert", wie: w.naam, spreuk: a.naam });
  return OK;
}

/** twee keer tikken op een gordelvak: drink de eerste van die soort uit de rugzak */
export function drinkGordel(s: GameState, c: Content, wie: string, vak: number): Uitkomst {
  const w = zoek(s, wie);
  const soort = w?.gordel[vak];
  if (!w || !soort) return nee("Dit gordelvak is leeg.");
  const stuk = w.rugzak.find((x) => x.item === soort);
  if (!stuk) return nee(`Geen ${c.voorwerpen[soort]?.naam ?? soort} meer in de rugzak.`);
  return gebruik(s, c, wie, stuk.id);
}

export function zetGordel(s: GameState, c: Content, wie: string, vak: number, soort: string | null): Uitkomst {
  const w = zoek(s, wie);
  if (!w || vak < 0 || vak >= w.gordel.length) return nee("Dat gordelvak bestaat niet.");
  if (soort && !c.voorwerpen[soort]?.drank) return nee("Alleen dranken passen in de gordel.");
  w.gordel[vak] = soort;
  return OK;
}

export function verplaats(s: GameState, c: Content, wie: string, stukId: string, x: number, y: number, gedraaid = false): Uitkomst {
  const w = zoek(s, wie);
  const stuk = w && stukVan(w, stukId);
  if (!w || !stuk) return nee("Dat voorwerp is er niet.");
  if (!past(w, c, stuk.item, x, y, gedraaid, stuk.id)) return nee("Past daar niet.");
  stuk.x = x;
  stuk.y = y;
  if (gedraaid) stuk.gedraaid = true;
  else delete stuk.gedraaid;
  return OK;
}

export function draag(s: GameState, c: Content, wie: string, stukId: string): Uitkomst {
  const w = zoek(s, wie);
  const stuk = w && stukVan(w, stukId);
  const d = stuk && c.voorwerpen[stuk.item];
  if (!w || !stuk || !d) return nee("Dat voorwerp is er niet.");
  if (!d.slot) return nee(`${d.naam} kun je niet dragen.`);
  const oud = w.slots[d.slot];
  w.rugzak = w.rugzak.filter((x) => x !== stuk);
  if (oud && !legIn(s, w, c, oud)) {
    w.rugzak.push(stuk);
    return nee(`${c.voorwerpen[oud]?.naam ?? oud} past niet meer in de rugzak.`);
  }
  if (oud) log(s, { t: "doetAf", wie: w.naam, voorwerp: c.voorwerpen[oud]?.naam ?? oud });
  w.fx = w.fx.filter((a) => a.src !== `slot:${d.slot}`);
  w.slots[d.slot] = stuk.item;
  if (d.fx) w.fx.push({ fx: d.fx, src: `slot:${d.slot}`, left: null });
  begrens(w, c);
  log(s, { t: "draagt", wie: w.naam, voorwerp: d.naam });
  return OK;
}

export function doeAf(s: GameState, c: Content, wie: string, slot: Slot): Uitkomst {
  const w = zoek(s, wie);
  const item = w?.slots[slot];
  if (!w || !item) return nee("Daar draagt hij niets.");
  if (!legIn(s, w, c, item)) return nee("Past niet in de rugzak.");
  delete w.slots[slot];
  w.fx = w.fx.filter((a) => a.src !== `slot:${slot}`);
  begrens(w, c);
  log(s, { t: "doetAf", wie: w.naam, voorwerp: c.voorwerpen[item]?.naam ?? item });
  return OK;
}

/** geven = een voorwerp naar een andere held slepen; mag altijd, als het past */
export function geef(s: GameState, c: Content, van: string, stukId: string, aan: string): Uitkomst {
  const w = zoek(s, van);
  const o = zoek(s, aan);
  const stuk = w && stukVan(w, stukId);
  if (!w || !o || !stuk) return nee("Dat kan niet.");
  if (w === o) return OK;
  if (!legIn(s, o, c, stuk.item)) return nee(`Past niet in de rugzak van ${o.naam}.`);
  w.rugzak = w.rugzak.filter((x) => x !== stuk);
  log(s, { t: "geeft", wie: w.naam, aan: o.naam, voorwerp: c.voorwerpen[stuk.item]?.naam ?? stuk.item });
  return OK;
}

/** een voorwerp uit de buit (s.grond) in de rugzak van een held */
export function raapOp(s: GameState, c: Content, wie: string, index: number): Uitkomst {
  const w = zoek(s, wie);
  const item = s.grond[index];
  if (!w || !item) return nee("Daar ligt niets.");
  if (!legIn(s, w, c, item)) return nee(`Past niet in de rugzak van ${w.naam}.`);
  s.grond.splice(index, 1);
  log(s, { t: "geeft", wie: "De buit", aan: w.naam, voorwerp: c.voorwerpen[item]?.naam ?? item });
  return OK;
}

// ---------------------------------------------------------------- monsters en spelleider
/** een monster op tafel: doet meteen mee, nog deze ronde op zijn plek in de volgorde */
export function plaatsMonster(s: GameState, c: Content, soort: string): Uitkomst {
  const d = c.wezens[soort];
  if (!d || d.kant !== "kwaad") return nee("Dat monster bestaat niet.");
  const nummers = s.wezens.filter((w) => w.soort === soort).map((w) => Number(w.naam.split(" ").pop()) || 0);
  const m = maakWezen(s, c, soort);
  m.naam = `${d.naam} ${Math.max(0, ...nummers) + 1}`;
  const gn = groepsniveau(s);
  m.basis.leven += 2 * (gn - 1);
  m.basis.kracht += Math.floor((gn - 1) / 2);
  if (m.beloning) m.beloning.xp += 2 * (gn - 1);
  m.nu.leven = waarde(m, "leven", c);
  s.wezens.push(m);
  if (s.fase === "tussen") {
    // tussen de gevechten: alleen klaarzetten; het gevecht begint met beginGevecht
    log(s, { t: "erbij", wie: m.naam });
    return OK;
  }
  // invoegen tussen wie nog niet aan de beurt was
  const nu = s.beurt ? s.volgorde.indexOf(s.beurt) : -1;
  const snel = waarde(m, "aanvalssnelheid", c);
  let plek = s.volgorde.length;
  for (let i = nu + 1; i < s.volgorde.length; i++) {
    const o = zoek(s, s.volgorde[i]);
    if (o && waarde(o, "aanvalssnelheid", c) < snel) { plek = i; break; }
  }
  s.volgorde.splice(plek, 0, m.id);
  log(s, { t: "erbij", wie: m.naam });
  if (!s.beurt) volgende(s, c);
  return OK;
}

/** van tafel halen, zonder dat het als verslagen telt */
export function haalVanTafel(s: GameState, c: Content, id: string): Uitkomst {
  const w = zoek(s, id);
  if (!w || w.kant !== "kwaad") return nee("Alleen monsters kun je van tafel halen.");
  const wasBeurt = s.beurt === id;
  if (wasBeurt) volgende(s, c);
  s.wezens = s.wezens.filter((x) => x !== w);
  s.volgorde = s.volgorde.filter((x) => x !== id);
  log(s, { t: "weg", wie: w.naam });
  return OK;
}

export function goedIdee(s: GameState, c: Content, wie: string): Uitkomst {
  const w = zoek(s, wie);
  if (!w || !isHeld(w)) return nee("Kies een held.");
  geefXp(s, c, w, 3, "goed idee");
  return OK;
}

export function doelBereikt(s: GameState, c: Content): Uitkomst {
  for (const h of helden(s)) geefXp(s, c, h, 5, "doel bereikt");
  return OK;
}

/** einde gevecht: monsters weg, tijdelijke effecten weg; helden houden leven, mana, buit en XP */
/** wie na het gevecht verslagen is, wordt wakker met dit leven (CLAUDE.md §2: niemand gaat dood) */
export const WAKKER_LEVEN = 1;

export function eindeGevecht(s: GameState, c: Content): Uitkomst {
  if (s.fase === "tussen") return nee("Er is geen gevecht bezig.");
  verdeelBuit(s, c);
  s.vorig = terugblik(s);
  s.wezens = s.wezens.filter((w) => w.kant === "goed");
  const wakker: string[] = [];
  for (const w of s.wezens) {
    w.fx = w.fx.filter((a) => a.left == null && !a.totEigenBeurt);
    begrens(w, c);
    if (!levend(w)) { w.nu.leven = WAKKER_LEVEN; wakker.push(w.naam); }
  }
  s.ronde = 1;
  s.log = [];
  s.fase = "tussen";
  s.volgorde = [];
  s.beurt = null;
  s.gedaan = false;
  for (const naam of wakker) log(s, { t: "wakker", wie: naam });
  return OK;
}

/** hoe het gevecht afliep, uit het logboek */
function terugblik(s: GameState): Terugblik {
  let xp = 0, goud = 0;
  const voorwerpen: string[] = [];
  for (const e of s.log) {
    if (e.t === "xp") xp += e.n;
    if (e.t === "buit") { goud += e.goud; voorwerpen.push(...e.voorwerpen); }
  }
  return { uitslag: verloren(s) ? "verslagen" : gewonnen(s) ? "gewonnen" : "gestopt", xp, goud, voorwerpen, rondes: s.ronde };
}

/** tussen de gevechten: begin het gevecht met de monsters die klaarstaan */
export function beginGevecht(s: GameState, c: Content): Uitkomst {
  if (s.fase !== "tussen") return nee("Er is al een gevecht bezig.");
  if (!s.wezens.some((w) => w.kant === "kwaad" && levend(w))) return nee("Zet eerst een monster op tafel.");
  s.fase = "gevecht";
  s.ronde = 1;
  s.log = [];
  log(s, { t: "begin" });
  startRonde(s, c);
  return OK;
}

/** rusten tussen de gevechten: leven en mana vol, tijdelijke effecten weg (verslagen helden worden ook wakker) */
export function rust(s: GameState, c: Content): Uitkomst {
  if (s.fase !== "tussen") return nee("Rusten kan alleen tussen de gevechten.");
  for (const w of s.wezens.filter((w) => w.kant === "goed")) {
    w.fx = w.fx.filter((a) => a.left == null && !a.totEigenBeurt);
    w.nu.leven = waarde(w, "leven", c);
    w.nu.mana = waarde(w, "mana", c);
    w.woede = {};
  }
  log(s, { t: "rust" });
  return OK;
}

export function zetLeven(s: GameState, c: Content, wie: string, n: number): Uitkomst {
  const w = zoek(s, wie);
  if (!w) return nee("Dat wezen is er niet.");
  w.nu.leven = Math.max(0, Math.min(waarde(w, "leven", c), Math.round(n)));
  log(s, { t: "tekst", wie: w.naam, tekst: `leven aangepast naar ${w.nu.leven}` });
  return OK;
}
