/**
 * Het spelscherm: de kaartentafel (CLAUDE.md §2). Monsters boven, middenlijn, held met hand en gordel onder.
 * Gebaren: één tik doet het voor de hand liggende, kaarten sleep je naar het doelwit. Geen dubbeltik (alleen straks in het grimoire). Worpen zie je nooit.
 */
import { Fragment } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import {
  type GameState, type LogEvent, type Wezen,
  beurtKlaar, doeActie, drinkGordel, gebruik, intentie, isHard, isHeld, kanActie, levend, monsterBeurt,
  WAKKER_LEVEN, beginGevecht, eindeGevecht, gewonnen, telSoort, verloren, waarde, wapen, wapenSchade, zin, zoek,
} from "@heldenbord/engine";
import { Balk, VBalk, initialen, opVel, oud, st } from "./beelden.tsx";
import { Beeld, plaatjeUrl, portret, wapenBeeld } from "./beeld/index.ts";
import { content as c, sessie } from "./sessie.ts";
import { Carrousel, Groei, Logboek, Rugzak, Spelleider } from "./panelen.tsx";
import { ZwaarteLabel, useInschatting } from "./zwaarte.tsx";
import { Gewonnen, Kamp } from "./kamp.tsx";
import { Buitscherm } from "./buitscherm.tsx";

// ---------------------------------------------------------------- meldingen
export interface Melding { id: number; tekst: string; ic: string; soort: "goed" | "slecht" | "fout" | "gewoon" }
let meldNr = 0;
let meldingen: Melding[] = [];
let zwevend: { id: number; naam: string; tekst: string; kleur: string; treffer?: string }[] = [];
const meldLuister = new Set<() => void>();
export function meld(m: Omit<Melding, "id">) {
  const id = ++meldNr;
  meldingen = [...meldingen.slice(-2), { ...m, id }];
  meldLuister.forEach((f) => f());
  setTimeout(() => { meldingen = meldingen.filter((x) => x.id !== id); meldLuister.forEach((f) => f()); }, 2600);
}
function zweef(naam: string, tekst: string, kleur: string, treffer?: string) {
  const id = ++meldNr;
  zwevend = [...zwevend, { id, naam, tekst, kleur, ...(treffer ? { treffer } : {}) }];
  setTimeout(() => { zwevend = zwevend.filter((x) => x.id !== id); meldLuister.forEach((f) => f()); }, 1400);
}

/** maak meldingen van de nieuwe gebeurtenissen: alleen uitkomsten, met een klein symbool */
function meldNieuw(nieuw: LogEvent[]) {
  for (const e of nieuw) {
    if (e.t === "schade") zweef(e.wie, `−${e.n}`, "#ff8a70", trefferBeeld(e.reden));
    if (e.t === "herstel" && e.naar > e.van) zweef(e.wie, `+${e.naar - e.van}`, e.bron === "mana" ? "#8bb6e6" : "#9ee08a");
  }
  const belangrijk = nieuw.filter((e) => ["raak", "mis", "ontwijkt", "verslagen", "niveau", "weerstand", "opGrond", "kanNiet", "meester", "spreekt", "gebruikt", "niemand", "boos", "verloren", "wakker", "leert"].includes(e.t));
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

/**
 * Welk treffer-effect (icoon/treffer-*) bij een klap hoort, geraden uit de reden in het logboek
 * ("Trol: Vuist", "Tovenaar: Vuur", "Vergiftigd"). Zonder plaatje: geen effect, alleen het getal.
 */
const TREFFERS: [RegExp, string][] = [
  [/vuur|vlam|brand|hitte|gloed/i, "vuur"], [/ijs|vries|vorst|bevro|kou/i, "ijs"], [/gif|zuur/i, "gif"],
  [/bliksem|vonk|donder/i, "bliksem"], [/wind|lucht|storm/i, "wind"],
  [/boog|pijl|werp|speer|spies/i, "pijl"], [/steen|rots|aarde|hamer|knots|vuist|klap|staart|schildslag|knuppel|moker/i, "steen"],
  [/magi|spreuk|arca|licht|schaduw|duister/i, "magie"],
];
function trefferBeeld(reden: string): string | undefined {
  const soort = TREFFERS.find(([r]) => r.test(reden))?.[1] ?? "snee";
  return plaatjeUrl(`icoon/treffer-${soort}`);
}

function Zwevend({ naam }: { naam: string }) {
  return <>{zwevend.filter((z) => z.naam === naam).map((z) => (
    <Fragment key={z.id}>
      {z.treffer && <img class="treffer" src={z.treffer} alt="" draggable={false} />}
      <span class="zweef" style={{ color: z.kleur }}>{z.tekst}</span>
    </Fragment>
  ))}</>;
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
type Sleep = { actie: string; x: number; y: number; sx: number; sy: number; bezig: boolean };
/** hoe lang je ziet wie er aan de beurt is voordat het monster toeslaat (tik = meteen) */
const MONSTER_WACHT = 1300;
let netGesleept = 0;
type Kies = { actie?: string; stuk?: string } | null;
type Paneel = null | "rugzak" | "carrousel" | "spelleider" | "groei" | "logboek" | "buit";

export function App() {
  const [, ververs] = useState(0);
  const [gekozen, setGekozen] = useState<string | null>(null);
  const [doelModus, setDoelModus] = useState<Kies>(null);
  const [paneel, setPaneel] = useState<Paneel>(null);
  const [paneelHeld, setPaneelHeld] = useState<string | null>(null);
  const [sleep, setSleep] = useState<Sleep | null>(null);
  const sleepRef = useRef<Sleep | null>(null);
  sleepRef.current = sleep;

  useEffect(() => {
    const f = () => ververs((n) => n + 1);
    const a = sessie.luister(f);
    meldLuister.add(f);
    const t = setInterval(() => { if (Date.now() - sessie.veranderdOp < 1700) f(); }, 400);
    return () => { a(); meldLuister.delete(f); clearInterval(t); };
  }, []);

  // oude opslag: een "gevecht" zonder monsters is eigenlijk tussen de gevechten
  useEffect(() => {
    const st0 = sessie.stand;
    if (!st0.fase && !st0.wezens.some((w) => w.kant === "kwaad")) {
      sessie.doe((s) => { s.fase = "tussen"; s.beurt = null; s.volgorde = []; return { ok: true }; });
    }
  }, []);

  // einde gevecht met buit: meteen het buitscherm
  const fase = sessie.stand.fase ?? "gevecht";
  const vorigeFase = useRef(fase);
  useEffect(() => {
    if (vorigeFase.current !== "tussen" && fase === "tussen" && sessie.stand.grond.length) setPaneel("buit");
    vorigeFase.current = fase;
  }, [fase]);

  // monsters spelen vanzelf: de engine kiest het doelwit (woede + toeval). Na Terug wacht hij op een tik.
  const beurtId = sessie.stand.beurt;
  const monsterAan = zoek(sessie.stand, beurtId)?.kant === "kwaad";
  useEffect(() => {
    if (!monsterAan || paneel || sessie.netTerug) return;
    const t = setTimeout(() => speelMonster(), MONSTER_WACHT);
    return () => clearTimeout(t);
  }, [beurtId, monsterAan, paneel, sessie.stand.log.length, sessie.netTerug]);

  // een actiekaart slepen naar het doelwit
  useEffect(() => {
    const beweeg = (e: PointerEvent) => {
      const d = sleepRef.current;
      if (!d) return;
      const p = opVel(e.clientX, e.clientY);
      setSleep({ ...d, x: p.x, y: p.y, bezig: d.bezig || Math.hypot(p.x - d.sx, p.y - d.sy) > 12 });
    };
    const los = (e: PointerEvent) => {
      const d = sleepRef.current;
      if (!d) return;
      setSleep(null);
      if (!d.bezig) return;
      netGesleept = performance.now();
      const el = document.elementsFromPoint(e.clientX, e.clientY).find((x) => (x as HTMLElement).dataset?.doel) as HTMLElement | undefined;
      laatLos(d.actie, el?.dataset.doel, opVel(e.clientX, e.clientY).y);
    };
    window.addEventListener("pointermove", beweeg);
    window.addEventListener("pointerup", los);
    window.addEventListener("pointercancel", los);
    return () => { window.removeEventListener("pointermove", beweeg); window.removeEventListener("pointerup", los); window.removeEventListener("pointercancel", los); };
  }, []);

  const s = sessie.stand;
  const inschatting = useInschatting(s);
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

  /** kaart losgelaten: op een doelwit, of (zonder doelwit nodig) ergens boven de hand */
  function laatLos(actie: string, doelId: string | undefined, y: number) {
    const st0 = sessie.stand;
    const wie = st0.beurt;
    const d = c.acties[actie]!;
    setDoelModus(null);
    if (!wie) return;
    if (d.doel === "geen" || d.doel === "zelf") {
      if (y < 440 || doelId) doe((s, c) => doeActie(s, c, wie, actie));
      return;
    }
    if (doelId) doe((s, c) => doeActie(s, c, wie, actie, doelId));
  }

  function pakKaart(e: PointerEvent, actie: string) {
    if (!heldNu) return;
    const mag = kanActie(s, c, heldNu.id, actie);
    if (!mag.ok) { meld({ tekst: mag.reden, ic: "d20", soort: "fout" }); return; }
    const p = opVel(e.clientX, e.clientY);
    setGekozen(actie);
    setDoelModus({ actie });
    setSleep({ actie, x: p.x, y: p.y, sx: p.x, sy: p.y, bezig: false });
  }

  function speelMonster() {
    const m = zoek(sessie.stand, sessie.stand.beurt);
    if (m?.kant === "kwaad") doe((s, c) => monsterBeurt(s, c, m.id));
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
            data-doel={m.id} onClick={(e) => { e.stopPropagation(); if (!opDoel(m) && dood) return; }}>
            {!dood && <span class="intentie"><Beeld r={intentie(c, m) === "aanval" ? wapenBeeld(m) : c.acties[intentie(c, m)]!.beeld} op="donker" kleur="#fbeee2" w={18} dik={2.6} /> {intentieTekst(s, m)}</span>}
            <div class="beeld" style={{ background: "radial-gradient(ellipse at 50% 30%,#5a2a1e,#1a100c)", overflow: "hidden" }}>
              <Beeld r={portret(m)} standaard="wezen/trol" w={150} h={146} />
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
  const tussen = s.fase === "tussen";
  const idx = s.beurt ? s.volgorde.indexOf(s.beurt) : -1;
  const middenlijn = (
    <>
      <div class="midden">
        <span class="ronde">{tussen ? "Kamp" : `Ronde ${s.ronde}`}</span>
        <span class="goudtal">● {s.goud} goud</span>
        {inschatting && !verloren(s) && <ZwaarteLabel z={inschatting} onClick={(e) => { e.stopPropagation(); meld({ tekst: inschatting.uitleg, ic: "d20", soort: "gewoon" }); }} />}
        <span class="volg">
          {s.volgorde.map((id, i) => {
            const w = zoek(s, id);
            if (!w) return null;
            const cls = [id === s.beurt ? "nu" : "", w.kant === "kwaad" ? "m" : "", i < idx || !levend(w) ? "uit" : ""].join(" ");
            return <i key={id} class={cls} title={w.naam}>{initialen(w.naam)}</i>;
          })}
        </span>
      </div>
      {tussen
        ? <div class={`goudknop beurtklaar kamp-start ${monsters.some(levend) ? "" : "uit"}`} onClick={(e) => { e.stopPropagation(); doe((s, c) => beginGevecht(s, c)); }}>Gevecht beginnen</div>
        : <div class={`goudknop beurtklaar ${heldNu ? "" : "uit"}`} onClick={(e) => { e.stopPropagation(); if (heldNu) { annuleer(); doe((s, c) => beurtKlaar(s, c)); } }}>
            Beurt klaar
          </div>}
    </>
  );

  // ------------------------------------------------ onderhelft: held of monsterbeurt
  const hmax = waarde(held, "leven", c), mmax = waarde(held, "mana", c);
  const heldPaneel = (
    <>
      <div class={`portret2 ${kiesbaar(held) ? "kiesbaar" : ""} ${levend(held) ? "" : "vaag"}`} style={st(32, 446, 190, 250)} data-doel={held.id}
        onClick={(e) => { e.stopPropagation(); if (!opDoel(held)) { setPaneelHeld(held.id); setPaneel("rugzak"); } }}>
        <Beeld r={portret(held)} standaard="wezen/trol" w={190} h={250} gloed="rgba(240,198,118,.35)" />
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
        <div key={v.id} class={`lijst kp vriend ${kiesbaar(v) ? "kiesbaar" : ""} ${levend(v) ? "" : "vaag"}`} style={st(290, 446 + i * 112, 96, 102)} data-doel={v.id}
          onClick={(e) => { e.stopPropagation(); if (!opDoel(v)) { setPaneelHeld(v.id); setPaneel("rugzak"); } }}>
          <Beeld r={portret(v)} standaard="wezen/trol" w={92} h={66} gloed="rgba(240,198,118,.2)" />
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
            onPointerDown={(e) => { e.stopPropagation(); pakKaart(e, id); }}
            onClick={(e) => { e.stopPropagation(); if (performance.now() - netGesleept < 400) return; setGekozen(id); setDoelModus(null); meld({ tekst: `${d.naam}: sleep de kaart naar ${d.doel === "vriend" ? "een vriend" : d.doel === "geen" || d.doel === "zelf" ? "de tafel" : "het doelwit"}.`, ic: "zwaard", soort: "gewoon" }); }}>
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
            onClick={(e) => { e.stopPropagation(); if (soort && n) doe((s, c) => drinkGordel(s, c, held.id, i)); else meld({ tekst: "Sleep in de rugzak een drank naar dit vak.", ic: "rugzak", soort: "gewoon" }); }}>
            {d ? <><Beeld r={d.beeld} w={52} op="donker" /><span class="tel">{n}</span></> : <span class="letter" style={{ fontSize: "22px", opacity: 0.6 }}>+</span>}
          </div>
        );
      })}
      <p class="abs letter hint" style={st(730, 736)}>{heldNu ? (doelModus?.stuk ? "tik het doelwit" : "sleep een kaart naar het doelwit") : ""}</p>
    </>
  );

  const monsterPaneel = monsterNu && (
    <div class="lijst rood monsterbeurt" style={st(32, 446, 980, 330)} onClick={(e) => { e.stopPropagation(); if (!sessie.netTerug) speelMonster(); }}>
      <div class="mb-beeld"><Beeld r={portret(monsterNu)} standaard="wezen/trol" w={180} h={210} /></div>
      <p class="disp mb-kop">{monsterNu.naam} is aan de beurt</p>
      <p class="mb-tekst">{monsterZin(s, monsterNu)}</p>
      {sessie.netTerug
        ? <div class="mb-knoppen"><div class="lijnknop rel" onClick={speelMonster}>Verder</div></div>
        : <p class="mb-vraag wacht">kiest zijn doelwit…</p>}
    </div>
  );

  // alle helden verslagen: het gevecht is voorbij. Niemand gaat dood (CLAUDE.md §2).
  const verlorenPaneel = (
    <div class="lijst rood monsterbeurt verloren" style={st(32, 446, 980, 330)} onClick={(e) => e.stopPropagation()}>
      <div class="mb-beeld"><Beeld r={portret(held)} standaard="wezen/trol" w={180} h={210} vul="#2a2420" /></div>
      <p class="disp mb-kop">De helden zijn verslagen</p>
      <p class="mb-tekst">Niemand gaat dood. De monsters trekken zich terug en de helden worden wakker met {WAKKER_LEVEN} leven; buit, goud en XP houden ze. In het kamp kunnen ze daarna rusten.</p>
      <div class="mb-knoppen">
        <div class="lijnknop rel" onClick={() => doe((s, c) => eindeGevecht(s, c))}>Wakker worden</div>
        <div class={`lijnknop rel ${sessie.kanTerug ? "" : "uit"}`} onClick={() => { if (sessie.kanTerug) sessie.terug(); }}>Terug</div>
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
        {tussen ? <Kamp open={(id, p) => { setPaneelHeld(id); setPaneel(p); }} />
          : verloren(s) ? verlorenPaneel
          : gewonnen(s) ? <Gewonnen />
          : monsterPaneel ?? <>{heldPaneel}{hand}{zijknoppen}</>}
        <div class="meldingen">
          {meldingen.map((m) => (
            <div key={m.id} class={`lijst melding ${m.soort}`}><Beeld r={`icoon/${m.ic}`} op="donker" kleur={m.soort === "fout" ? "#f0a093" : "#f0c676"} w={28} /><span>{m.tekst}</span></div>
          ))}
        </div>
        {sleep?.bezig && (() => {
          const d = c.acties[sleep.actie]!;
          return (
            <div class={`pk ak sleepkaart ${d.spreuk ? "k-spreuk blauw" : "k-actie"} ${oud(d.naam)}`} style={st(sleep.x - 60, sleep.y - 90)}>
              <span class="ico" style={{ margin: "14px 0 6px" }}><Beeld r={sleep.actie === "aanval" ? wapenBeeld(held) : d.beeld} kleur={d.spreuk ? "#24406b" : "#24170c"} w={44} /></span>
              <p class="anaam">{d.naam}</p>
            </div>
          );
        })()}
        {paneel && (
          <div class="dim" onClick={(e) => { e.stopPropagation(); setPaneel(null); }}>
            <div onClick={(e) => e.stopPropagation()}>
              {paneel === "rugzak" && <Rugzak heldId={paneelHeld ?? held.id} sluit={() => setPaneel(null)} gooi={(stuk) => { setPaneel(null); setDoelModus({ stuk }); }} />}
              {paneel === "carrousel" && <Carrousel sluit={() => setPaneel(null)} />}
              {paneel === "spelleider" && <Spelleider sluit={() => setPaneel(null)} />}
              {paneel === "groei" && <Groei heldId={paneelHeld ?? held.id} sluit={() => setPaneel(null)} />}
              {paneel === "logboek" && <Logboek sluit={() => setPaneel(null)} />}
              {paneel === "buit" && <Buitscherm sluit={() => setPaneel(null)} />}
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
    : `Loopt tot ${lopen} vakjes en slaat met zijn ${wp.naam} (${wapenSchade(m, c)} schade).`;
}
