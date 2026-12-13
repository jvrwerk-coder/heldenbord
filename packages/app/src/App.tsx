/**
 * Het spelscherm: de kaartentafel (CLAUDE.md §2). Monsters boven, middenlijn, held met hand en gordel onder.
 * Gebaren: één keer tikken kiest, twee keer tikken doet het. Worpen zie je nooit.
 */
import { useEffect, useState } from "preact/hooks";
import {
  type GameState, type LogEvent, type Wezen,
  beurtKlaar, doeActie, drinkGordel, gebruik, intentie, isHard, isHeld, kanActie, levend, monsterBeurt,
  telSoort, waarde, wapen, wapenSchade, zin, zoek,
} from "@heldenbord/engine";
import { Balk, VBalk, initialen, oud, st } from "./beelden.tsx";
import { Beeld, wapenBeeld } from "./beeld/index.ts";
import { content as c, sessie } from "./sessie.ts";
import { Carrousel, Groei, Logboek, Rugzak, Spelleider } from "./panelen.tsx";

// ---------------------------------------------------------------- tikken en twee keer tikken
let laatsteTik = { sleutel: "", t: 0 };
export function tik(sleutel: string, enkel: () => void, dubbel: () => void) {
  return (e: Event) => {
    e.stopPropagation();
    const nu = performance.now();
    if (laatsteTik.sleutel === sleutel && nu - laatsteTik.t < 380) {
      laatsteTik = { sleutel: "", t: 0 };
      dubbel();
    } else {
      laatsteTik = { sleutel, t: nu };
      enkel();
    }
  };
}

// ---------------------------------------------------------------- meldingen
export interface Melding { id: number; tekst: string; ic: string; soort: "goed" | "slecht" | "fout" | "gewoon" }
let meldNr = 0;
let meldingen: Melding[] = [];
let zwevend: { id: number; naam: string; tekst: string; kleur: string }[] = [];
const meldLuister = new Set<() => void>();
export function meld(m: Omit<Melding, "id">) {
  const id = ++meldNr;
  meldingen = [...meldingen.slice(-2), { ...m, id }];
  meldLuister.forEach((f) => f());
  setTimeout(() => { meldingen = meldingen.filter((x) => x.id !== id); meldLuister.forEach((f) => f()); }, 2600);
}
function zweef(naam: string, tekst: string, kleur: string) {
  const id = ++meldNr;
  zwevend = [...zwevend, { id, naam, tekst, kleur }];
  setTimeout(() => { zwevend = zwevend.filter((x) => x.id !== id); meldLuister.forEach((f) => f()); }, 1400);
}

/** maak meldingen van de nieuwe gebeurtenissen: alleen uitkomsten, met een klein symbool */
function meldNieuw(nieuw: LogEvent[]) {
  for (const e of nieuw) {
    if (e.t === "schade") zweef(e.wie, `−${e.n}`, "#ff8a70");
    if (e.t === "herstel" && e.naar > e.van) zweef(e.wie, `+${e.naar - e.van}`, e.bron === "mana" ? "#8bb6e6" : "#9ee08a");
  }
  const belangrijk = nieuw.filter((e) => ["raak", "mis", "ontwijkt", "verslagen", "niveau", "weerstand", "opGrond", "kanNiet", "meester", "spreekt", "gebruikt", "niemand"].includes(e.t));
  for (const e of belangrijk.slice(-3)) {
    const ic = e.t === "raak" ? (e.superworp ? "groei" : "zwaard") : e.t === "ontwijkt" ? "boog" : e.t === "verslagen" ? "schild" : e.t === "niveau" ? "groei" : e.t === "spreekt" ? "vlam" : "d20";
    const soort = e.t === "verslagen" || e.t === "niveau" || e.t === "ontwijkt" ? "goed" : e.t === "mis" || e.t === "niemand" ? "gewoon" : "gewoon";
    meld({ tekst: zin(e), ic, soort });
  }
}

/** voer een opdracht uit; bij een weigering een melding in gewone taal */
export function doe(f: Parameters<typeof sessie.doe>[0]): boolean {
  const voor = sessie.stand.log.length;
  const r = sessie.doe(f);
  if (!r.ok) meld({ tekst: r.reden, ic: "d20", soort: "fout" });
  else meldNieuw(sessie.stand.log.slice(voor));
  return r.ok;
}

// ---------------------------------------------------------------- kleine onderdelen
const isSlecht = (fx: string) => ["ijs", "verdoofd", "gif", "kikker"].includes(fx);
function Medaillons({ w, licht = false }: { w: Wezen; licht?: boolean }) {
  const zichtbaar = w.fx.filter((a) => !c.effecten[a.fx]?.verborgen);
  return (
    <p class="meds">
      {zichtbaar.map((a) => (
        <span class={`med ${isSlecht(a.fx) ? "r" : ""} ${licht ? "licht" : ""}`}>
          {c.effecten[a.fx]!.beeld && <Beeld r={c.effecten[a.fx]!.beeld} w={15} op="donker" dik={2.8} />}
          {c.effecten[a.fx]!.naam}{a.left != null ? ` ${a.left}` : ""}
        </span>
      ))}
    </p>
  );
}

/** verlies = wat er bij de laatste stap af ging (een tel licht zichtbaar) */
function verlies(w: Wezen, k: "leven" | "mana"): number {
  const v = sessie.vorige && Date.now() - sessie.veranderdOp < 1500 ? zoek(sessie.vorige, w.id) : undefined;
  return v ? Math.max(0, v.nu[k] - w.nu[k]) : 0;
}

function Zwevend({ naam }: { naam: string }) {
  return <>{zwevend.filter((z) => z.naam === naam).map((z) => <span key={z.id} class="zweef" style={{ color: z.kleur }}>{z.tekst}</span>)}</>;
}

function intentieTekst(s: GameState, m: Wezen): string {
  const id = intentie(c, m);
  const d = c.acties[id]!;
  if (id === "aanval") {
    const wp = wapen(m, c);
    return `${wapenSchade(m, c)} schade${s.afstanden ? (wp.bereik ? ` · ${wp.bereik} vakjes` : " · naast") : ""}`;
  }
  return `${d.naam}${s.afstanden && d.bereik ? ` · ${d.bereik} vakjes` : ""}`;
}

// ---------------------------------------------------------------- het spelscherm
type Kies = { actie?: string; stuk?: string } | null;
type Paneel = null | "rugzak" | "carrousel" | "spelleider" | "groei" | "logboek";

export function App() {
  const [, ververs] = useState(0);
  const [gekozen, setGekozen] = useState<string | null>(null);
  const [doelModus, setDoelModus] = useState<Kies>(null);
  const [paneel, setPaneel] = useState<Paneel>(null);
  const [paneelHeld, setPaneelHeld] = useState<string | null>(null);

  useEffect(() => {
    const f = () => ververs((n) => n + 1);
    const a = sessie.luister(f);
    meldLuister.add(f);
    const t = setInterval(() => { if (Date.now() - sessie.veranderdOp < 1700) f(); }, 400);
    return () => { a(); meldLuister.delete(f); clearInterval(t); };
  }, []);

  const s = sessie.stand;
  const nu = zoek(s, s.beurt);
  const heldNu = nu && nu.kant === "goed" ? nu : undefined;
  const monsterNu = nu && nu.kant === "kwaad" ? nu : undefined;
  // wie staat onderaan: de held die aan de beurt is, anders de eerste held
  const held = heldNu ?? s.wezens.find(isHeld)!;
  const monsters = s.wezens.filter((w) => w.kant === "kwaad");
  const vrienden = s.wezens.filter((w) => w.kant === "goed" && w.id !== held.id);

  const annuleer = () => { setDoelModus(null); setGekozen(null); };

  /** een doelwit aangetikt terwijl je een doelwit kiest */
  function opDoel(w: Wezen) {
    if (!doelModus || !heldNu) return false;
    if (doelModus.actie) doe((s, c) => doeActie(s, c, heldNu.id, doelModus.actie!, w.id));
    else if (doelModus.stuk) doe((s, c) => gebruik(s, c, heldNu.id, doelModus.stuk!, w.id));
    annuleer();
    return true;
  }

  /** twee keer tikken op een actiekaart: doen, of eerst een doelwit kiezen */
  function speel(actie: string) {
    if (!heldNu) return;
    const mag = kanActie(s, c, heldNu.id, actie);
    if (!mag.ok) { meld({ tekst: mag.reden, ic: "d20", soort: "fout" }); return; }
    const d = c.acties[actie]!;
    if (d.doel === "geen" || d.doel === "zelf") { doe((s, c) => doeActie(s, c, heldNu.id, actie)); annuleer(); return; }
    setGekozen(actie);
    setDoelModus({ actie });
  }

  const kiesbaar = (w: Wezen) => {
    if (!doelModus || !heldNu || !levend(w)) return false;
    const d = doelModus.actie ? c.acties[doelModus.actie]!.doel : c.voorwerpen[heldNu.rugzak.find((x) => x.id === doelModus.stuk)?.item ?? ""]?.gebruik?.doel;
    return d === "ieder" || (d === "vijand" && w.kant !== heldNu.kant) || (d === "vriend" && w.kant === heldNu.kant);
  };

  // ------------------------------------------------ monsters
  const breed = monsters.length * 204 + 146;
  const schaal = Math.min(1, 760 / breed);
  const monsterRij = (
    <div class="monsterrij" style={{ transform: `scale(${schaal})` }}>
      {monsters.map((m) => {
        const dood = !levend(m);
        const max = waarde(m, "leven", c), mmax = waarde(m, "mana", c);
        return (
          <div key={m.id} class={`pk mk rood k-monster ${oud(m.naam)} ${s.beurt === m.id ? "gloei" : ""} ${kiesbaar(m) ? "kiesbaar" : ""} ${dood ? "vaag" : ""}`}
            onClick={(e) => { e.stopPropagation(); if (!opDoel(m) && dood) return; }}>
            {!dood && <span class="intentie"><Beeld r={intentie(c, m) === "aanval" ? wapenBeeld(m) : c.acties[intentie(c, m)]!.beeld} op="donker" kleur="#fbeee2" w={18} dik={2.6} /> {intentieTekst(s, m)}</span>}
            <div class="beeld" style={{ background: "radial-gradient(ellipse at 50% 30%,#5a2a1e,#1a100c)", overflow: "hidden" }}>
              <Beeld r={m.beeld} standaard="wezen/trol" w={150} h={146} />
            </div>
            <p class="naam">{m.naam}</p>
            <div class="rij"><Balk nu={m.nu.leven} max={max} verlies={verlies(m, "leven")} w={118} /><span class="getal">{m.nu.leven}/{max}</span></div>
            {mmax > 0 && <div style={{ marginTop: "4px" }}><Balk nu={m.nu.mana} max={mmax} soort="mana" w={118} /></div>}
            <Medaillons w={m} />
            {dood && <span class="stempel klein">Verslagen</span>}
            <Zwevend naam={m.naam} />
          </div>
        );
      })}
      <div class="leeg plus" onClick={(e) => { e.stopPropagation(); setPaneel("carrousel"); }}>
        <span>+</span>monster
      </div>
    </div>
  );

  // ------------------------------------------------ middenlijn
  const idx = s.beurt ? s.volgorde.indexOf(s.beurt) : -1;
  const middenlijn = (
    <>
      <div class="midden">
        <span class="ronde">Ronde {s.ronde}</span>
        <span class="goudtal">● {s.goud} goud</span>
        <span class="volg">
          {s.volgorde.map((id, i) => {
            const w = zoek(s, id);
            if (!w) return null;
            const cls = [id === s.beurt ? "nu" : "", w.kant === "kwaad" ? "m" : "", i < idx || !levend(w) ? "uit" : ""].join(" ");
            return <i key={id} class={cls} title={w.naam}>{initialen(w.naam)}</i>;
          })}
        </span>
      </div>
      <div class={`goudknop beurtklaar ${heldNu ? "" : "uit"}`} onClick={(e) => { e.stopPropagation(); if (heldNu) { annuleer(); doe((s, c) => beurtKlaar(s, c)); } }}>
        Beurt klaar
      </div>
    </>
  );

  // ------------------------------------------------ onderhelft: held of monsterbeurt
  const hmax = waarde(held, "leven", c), mmax = waarde(held, "mana", c);
  const heldPaneel = (
    <>
      <div class={`portret2 ${kiesbaar(held) ? "kiesbaar" : ""} ${levend(held) ? "" : "vaag"}`} style={st(32, 446, 190, 250)}
        onClick={tik(`p${held.id}`, () => { opDoel(held); }, () => { setPaneelHeld(held.id); setPaneel("rugzak"); })}>
        <Beeld r={held.beeld} standaard="wezen/trol" w={190} h={250} gloed="rgba(240,198,118,.35)" />
        {!levend(held) && <span class="stempel klein">Verslagen</span>}
        <Zwevend naam={held.naam} />
      </div>
      <VBalk x={230} y={446} h={250} nu={held.nu.leven} max={hmax} verlies={verlies(held, "leven")} />
      {mmax > 0 && <VBalk x={254} y={446} h={250} nu={held.nu.mana} max={mmax} soort="mana" />}
      <p class="abs getal" style={{ ...st(226, 702), fontSize: "14px", color: "#e07a6c" }}>{held.nu.leven}</p>
      {mmax > 0 && <p class="abs getal" style={{ ...st(252, 702), fontSize: "14px", color: "#8bb6e6" }}>{held.nu.mana}</p>}
      <p class="abs hnaam" style={{ ...st(32, 712), fontSize: "24px" }}>{held.naam} {held.niveau && <small>niveau {held.niveau}</small>}</p>
      <div class="abs held-meds" style={st(32, 748, 360)}><Medaillons w={held} licht /></div>
      {vrienden.slice(0, 3).map((v, i) => (
        <div key={v.id} class={`lijst kp vriend ${kiesbaar(v) ? "kiesbaar" : ""} ${levend(v) ? "" : "vaag"}`} style={st(290, 446 + i * 112, 96, 102)}
          onClick={tik(`v${v.id}`, () => { opDoel(v); }, () => { setPaneelHeld(v.id); setPaneel("rugzak"); })}>
          <Beeld r={v.beeld} standaard="wezen/trol" w={92} h={66} gloed="rgba(240,198,118,.2)" />
          <p class="letter" style={{ fontSize: "14px" }}>{v.naam}</p>
          <div style={{ width: "80px" }}><Balk nu={v.nu.leven} max={waarde(v, "leven", c)} verlies={verlies(v, "leven")} /></div>
          {v.fx.some((a) => isSlecht(a.fx)) && <span class="mini-med">{c.effecten[v.fx.find((a) => isSlecht(a.fx))!.fx]!.naam}</span>}
          <Zwevend naam={v.naam} />
        </div>
      ))}
    </>
  );

  const acties = heldNu ? held.acties : [];
  const stap = acties.length > 1 ? Math.min(152, 600 / (acties.length - 1)) : 0;
  const hand = (
    <>
      {acties.map((id, i) => {
        const d = c.acties[id]!;
        const kan = kanActie(s, c, held.id, id).ok;
        const wp = wapen(held, c);
        const tekst = id === "aanval"
          ? `${wapenSchade(held, c)} schade, ${wp.bereik ? (s.afstanden ? `${wp.bereik} vakjes` : "op afstand") : "naast je"}`
          : `${d.tekst}${s.afstanden && d.bereik && d.doel !== "vriend" ? `, ${d.bereik} vakjes` : ""}`;
        const rot = (i - (acties.length - 1) / 2) * 3.5;
        return (
          <div key={id} class={`pk ak ${d.spreuk ? "k-spreuk blauw" : "k-actie"} ${oud(d.naam)} ${gekozen === id ? "gloei goud" : ""} ${kan ? "" : "vaag"}`}
            style={{ ...st(412 + i * stap, 470 + Math.abs(rot) * 2.4), transform: `rotate(${rot}deg)` }}
            onClick={tik(`a${id}`, () => { setGekozen(id); setDoelModus(null); }, () => speel(id))}>
            {d.kost ? <span class="kosten">{d.kost}</span> : null}
            <span class="ico" style={{ margin: "14px 0 6px" }}><Beeld r={id === "aanval" ? wapenBeeld(held) : d.beeld} kleur={d.spreuk ? "#24406b" : "#24170c"} w={52} /></span>
            <p class="anaam">{id === "aanval" ? d.naam : d.naam}</p>
            <p class="atekst">{tekst}</p>
          </div>
        );
      })}
      <p class="abs letter" style={st(420, 690)}>gordel</p>
      {held.gordel.map((soort, i) => {
        const n = soort ? telSoort(held, soort) : 0;
        const d = soort ? c.voorwerpen[soort] : undefined;
        return (
          <div key={i} class={`vak ${soort && n ? "" : "leeg"}`} style={st(420 + i * 76, 712)}
            onClick={tik(`g${held.id}${i}`, () => { if (d) meld({ tekst: `${d.naam}: ${d.tekst}. Tik twee keer om te drinken.`, ic: "blad", soort: "gewoon" }); }, () => { if (soort) doe((s, c) => drinkGordel(s, c, held.id, i)); })}>
            {d ? <><Beeld r={d.beeld} w={52} op="donker" /><span class="tel">{n}</span></> : <span class="letter" style={{ fontSize: "22px", opacity: 0.6 }}>+</span>}
          </div>
        );
      })}
      <p class="abs letter hint" style={st(730, 736)}>{heldNu ? (doelModus ? "tik het doelwit" : "tik twee keer om te doen") : ""}</p>
    </>
  );

  const doelen = s.wezens.filter((w) => w.kant === "goed" && levend(w));
  const monsterPaneel = monsterNu && (
    <div class="lijst rood monsterbeurt" style={st(32, 446, 980, 330)} onClick={(e) => e.stopPropagation()}>
      <div class="mb-beeld"><Beeld r={monsterNu.beeld} standaard="wezen/trol" w={180} h={210} /></div>
      <p class="disp mb-kop">{monsterNu.naam} is aan de beurt</p>
      <p class="mb-tekst">{monsterZin(s, monsterNu)}</p>
      <p class="disp mb-vraag">Wie kan hij raken?</p>
      <div class="mb-knoppen">
        {doelen.map((h) => (
          <div key={h.id} class="lijnknop rel" onClick={() => doe((s, c) => monsterBeurt(s, c, monsterNu.id, h.id))}>
            <Beeld r={h.beeld} standaard="wezen/trol" w={40} h={44} gloed="rgba(0,0,0,0)" vul="#d8cfbf" />{h.naam}
          </div>
        ))}
        <div class="lijnknop rel niemand" onClick={() => doe((s, c) => monsterBeurt(s, c, monsterNu.id, null))}>Niemand</div>
      </div>
    </div>
  );

  const zijknoppen = (
    <>
      {([["rugzak", "Rugzak", `${40 - vrijeVakkenVan(held)}/40`], ["groei", "Groei", held.niveau ? `${held.xp}/${Math.round(10 * held.niveau * s.tempo)}` : ""]] as const).map(([p, n, w], i) => (
        <div key={p} class={`lijst zk knop ${p === "groei" && (held.open ?? 0) > 0 ? "goud gloei" : ""}`} style={st(1050, 470 + i * 72)}
          onClick={(e) => { e.stopPropagation(); setPaneelHeld(held.id); setPaneel(p); }}>
          <span class="rij"><Beeld r={`icoon/${p}`} kleur="#e3c07a" w={30} op="donker" />{n}</span><b>{w}</b>
        </div>
      ))}
    </>
  );

  const laatste = s.log.slice(-1)[0];
  return (
    <div class="podium">
      <div class="vel vel-volw spel" onClick={annuleer}>
        <div class="mist m1" /><div class="mist m2" /><div class="mistrand" />
        <p class="verteller">{doelModus ? "Tik het doelwit…" : laatste ? zin(laatste) : ""}</p>
        <div class="lijst rond ik knop" style={st(1110, 20)} onClick={(e) => { e.stopPropagation(); setPaneel("logboek"); }}><Beeld r="icoon/rol" kleur="#e3c07a" w={30} op="donker" /></div>
        <div class="lijst rond ik knop" style={st(1188, 20)} onClick={(e) => { e.stopPropagation(); setPaneel("spelleider"); }}><Beeld r="icoon/d20" kleur="#e3c07a" w={30} op="donker" /></div>
        {monsterRij}
        {middenlijn}
        {monsterPaneel ?? <>{heldPaneel}{hand}{zijknoppen}</>}
        <div class="meldingen">
          {meldingen.map((m) => (
            <div key={m.id} class={`lijst melding ${m.soort}`}><Beeld r={`icoon/${m.ic}`} op="donker" kleur={m.soort === "fout" ? "#f0a093" : "#f0c676"} w={28} /><span>{m.tekst}</span></div>
          ))}
        </div>
        {paneel && (
          <div class="dim" onClick={(e) => { e.stopPropagation(); setPaneel(null); }}>
            <div onClick={(e) => e.stopPropagation()}>
              {paneel === "rugzak" && <Rugzak heldId={paneelHeld ?? held.id} sluit={() => setPaneel(null)} gooi={(stuk) => { setPaneel(null); setDoelModus({ stuk }); }} />}
              {paneel === "carrousel" && <Carrousel sluit={() => setPaneel(null)} />}
              {paneel === "spelleider" && <Spelleider sluit={() => setPaneel(null)} />}
              {paneel === "groei" && <Groei heldId={paneelHeld ?? held.id} sluit={() => setPaneel(null)} />}
              {paneel === "logboek" && <Logboek sluit={() => setPaneel(null)} />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function vrijeVakkenVan(w: Wezen): number {
  let n = 0;
  for (const x of w.rugzak) { const [b, h] = c.voorwerpen[x.item]?.vorm ?? [1, 1]; n += b * h; }
  return 40 - n;
}

/** de zin op de monsterkaart: met of zonder vakjes (CLAUDE.md §5.13) */
function monsterZin(s: GameState, m: Wezen): string {
  if (isHard(m, c)) return `${m.naam} kan niets doen.`;
  const id = intentie(c, m);
  const d = c.acties[id]!;
  const wp = wapen(m, c);
  if (id !== "aanval") return s.afstanden && d.bereik ? `Spreekt ${d.naam} op een held tot ${d.bereik} vakjes ver.` : `Spreekt ${d.naam} op een held.`;
  if (!s.afstanden) return `Valt een held aan met zijn ${wp.naam} (${wapenSchade(m, c)} schade).`;
  const lopen = waarde(m, "snelheid", c);
  return wp.bereik
    ? `Blijft staan en schiet tot ${wp.bereik} vakjes ver met zijn ${wp.naam} (${wapenSchade(m, c)} schade).`
    : `Loopt tot ${lopen} vakjes naar de dichtstbijzijnde held en slaat met zijn ${wp.naam} (${wapenSchade(m, c)} schade).`;
}
