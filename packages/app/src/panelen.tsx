/** Panelen boven de tafel: rugzak (MM7-raster), monster kiezen, spelleider, groei en logboek. Donkere omlijsting, kaarten op papier. */
import { useEffect, useRef, useState } from "preact/hooks";
import {
  type Inschatting, type Slot, type Stuk, type Wezen, schatMetErbij,
  RASTER, STAT_KEYS, NAAM, biedTalenten, doeAf, doelBereikt, draag, eindeGevecht, fmt, gebruik, geef, goedIdee, leesBoek,
  isHeld, kiesTalent, levend, nodigXp, plaatsMonster, raapOp, stat, verplaats, vorm, zetGordel, zin, zoek,
} from "@heldenbord/engine";
import { Balk, opVel, oud, st } from "./beelden.tsx";
import { NAAM_ZWAARTE, ZwaarteLabel, useInschatting } from "./zwaarte.tsx";
import { Beeld, isFles, portret } from "./beeld/index.ts";
import { content as c, sessie } from "./sessie.ts";
import { GROEPEN } from "./bestiarium.ts";
import { doe, meld } from "./App.tsx";

function Sluit({ sluit }: { sluit: () => void }) {
  return <div class="lijst rond ik knop sluit" onClick={sluit}><span style={{ fontSize: "26px", color: "#e3c07a" }}>×</span></div>;
}

// ================================================================ rugzak
const CEL = 86;
const X0 = 470, Y0 = 92;
/** zes draagplekken rond het poppetje (docs/armory.md §12): hoofd boven, voeten onder */
const SLOTPLEK: Record<Slot, [number, number, string]> = {
  hoofd: [187, 146, "hoofd"],
  wapen: [56, 196, "wapen"], hand: [326, 196, "andere hand"],
  lichaam: [56, 340, "lichaam"], sieraad: [326, 340, "sieraad"],
  voeten: [187, 462, "voeten"],
};

/** wat er in de rugzak gekozen is: een stuk in het raster, een draagplek of een gordelvak */
type Keuze = { stuk: string } | { slot: Slot } | { vak: number };
/** knop in de onderbalk: één tik doet het (geen dubbeltik) */
type Knop = { tekst: string; doe: () => void };

type Sleep = { van: "rugzak" | "slot" | "gordel"; stuk?: Stuk; slot?: Slot; vak?: number; item: string; gx: number; gy: number; x: number; y: number; bezig: boolean; sx: number; sy: number };

export function Rugzak({ heldId, sluit, gooi }: { heldId: string; sluit: () => void; gooi: (stuk: string) => void }) {
  const [wieId, setWie] = useState(heldId);
  const [keuze, setKeuze] = useState<Keuze | null>(null);
  const [sleep, setSleep] = useState<Sleep | null>(null);
  const sleepRef = useRef<Sleep | null>(null);
  sleepRef.current = sleep;
  const s = sessie.stand;
  const w = zoek(s, wieId) ?? s.wezens.find(isHeld)!;
  const vrienden = s.wezens.filter((x) => x.kant === "goed" && x.id !== w.id);


  function begin(e: PointerEvent, info: Omit<Sleep, "x" | "y" | "bezig" | "sx" | "sy">) {
    const p = opVel(e.clientX, e.clientY);
    setSleep({ ...info, x: p.x, y: p.y, sx: p.x, sy: p.y, bezig: false });
  }

  useEffect(() => {
    const beweeg = (e: PointerEvent) => {
      const d = sleepRef.current;
      if (!d) return;
      const p = opVel(e.clientX, e.clientY);
      const bezig = d.bezig || Math.hypot(p.x - d.sx, p.y - d.sy) > 8;
      setSleep({ ...d, x: p.x, y: p.y, bezig });
    };
    const los = (e: PointerEvent) => {
      const d = sleepRef.current;
      setSleep(null);
      if (!d || !d.bezig) return;
      const doelEl = (document.elementsFromPoint(e.clientX, e.clientY).find((el) => (el as HTMLElement).dataset?.drop) as HTMLElement | undefined);
      laat(d, doelEl?.dataset.drop ?? "", e);
    };
    window.addEventListener("pointermove", beweeg);
    window.addEventListener("pointerup", los);
    return () => { window.removeEventListener("pointermove", beweeg); window.removeEventListener("pointerup", los); };
  }, [wieId]);

  function laat(d: Sleep, doel: string, e: PointerEvent) {
    const [soort, arg] = doel.split(":");
    if (soort === "raster") {
      const p = opVel(e.clientX, e.clientY);
      const x = Math.floor((p.x - 14 - X0) / CEL) - d.gx;
      const y = Math.floor((p.y - 14 - Y0) / CEL) - d.gy;
      if (d.van === "rugzak" && d.stuk) {
        const stuk = d.stuk;
        const gedraaid = !!stuk.gedraaid;
        doe((s, c) => {
          const r = verplaats(s, c, w.id, stuk.id, x, y, gedraaid);
          return r.ok ? r : verplaats(s, c, w.id, stuk.id, x, y, !gedraaid);
        });
      } else if (d.van === "slot" && d.slot) doe((s, c) => doeAf(s, c, w.id, d.slot!));
      else if (d.van === "gordel" && d.vak != null) doe((s, c) => zetGordel(s, c, w.id, d.vak!, null));
    } else if (soort === "slot" && d.van === "rugzak" && d.stuk) {
      doe((s, c) => draag(s, c, w.id, d.stuk!.id));
    } else if (soort === "gordel") {
      const vak = Number(arg);
      if (d.van === "gordel" && d.vak != null) {
        const van = d.vak;
        doe((s, c) => { const item = s.wezens.find((x) => x.id === w.id)!.gordel[van] ?? null; zetGordel(s, c, w.id, van, null); return zetGordel(s, c, w.id, vak, item); });
      } else doe((s, c) => zetGordel(s, c, w.id, vak, d.item));
    } else if (soort === "held" && d.van === "rugzak" && d.stuk) {
      doe((s, c) => geef(s, c, w.id, d.stuk!.id, arg!));
    } else if (!soort && d.van === "gordel" && d.vak != null) {
      doe((s, c) => zetGordel(s, c, w.id, d.vak!, null));
    }
  }

  /** wat je met een stuk kunt doen: lezen, drinken, gooien of dragen */
  function knoppenVoor(stuk: Stuk): Knop[] {
    const d = c.voorwerpen[stuk.item]!;
    const k: Knop[] = [];
    if (d.leert) k.push({ tekst: "Lezen", doe: () => doe((s, c) => leesBoek(s, c, w.id, stuk.id)) });
    if (d.gebruik?.doel === "zelf") k.push({ tekst: d.drank && isFles(d.beeld) ? "Drinken" : d.drank ? "Eten" : "Gebruiken", doe: () => doe((s, c) => gebruik(s, c, w.id, stuk.id)) });
    else if (d.gebruik) k.push({ tekst: d.gebruik.doel === "vriend" ? "Gebruiken" : "Gooien", doe: () => { if (s.beurt !== w.id) meld({ tekst: `${w.naam} is niet aan de beurt.`, ic: "d20", soort: "fout" }); else gooi(stuk.id); } });
    if (d.slot) k.push({ tekst: "Dragen", doe: () => doe((s, c) => draag(s, c, w.id, stuk.id)) });
    return k;
  }

  let gekozenItem: string | undefined;
  let knoppen: Knop[] = [];
  if (keuze && "stuk" in keuze) {
    const stuk = w.rugzak.find((x) => x.id === keuze.stuk);
    if (stuk) { gekozenItem = stuk.item; knoppen = knoppenVoor(stuk); }
  } else if (keuze && "slot" in keuze) {
    gekozenItem = w.slots[keuze.slot];
    const slot = keuze.slot;
    if (gekozenItem) knoppen = [{ tekst: "Afdoen", doe: () => doe((s, c) => doeAf(s, c, w.id, slot)) }];
  } else if (keuze && "vak" in keuze) {
    gekozenItem = w.gordel[keuze.vak] ?? undefined;
    const vak = keuze.vak;
    const stuk = gekozenItem ? w.rugzak.find((x) => x.item === gekozenItem) : undefined;
    if (stuk) knoppen = knoppenVoor(stuk);
    if (gekozenItem) knoppen.push({ tekst: "Uit de gordel", doe: () => { doe((s, c) => zetGordel(s, c, w.id, vak, null)); setKeuze(null); } });
  }
  const info = gekozenItem ? c.voorwerpen[gekozenItem] : undefined;
  return (
    <div class="lijst paneel rugzak" style={st(14, 14, 1252, 772)} onPointerDown={(e) => e.stopPropagation()}>
      <Sluit sluit={sluit} />
      <p class="disp pkop">{w.naam}</p>
      <p class="psub">● {s.goud} goud van de groep</p>
      {/* poppetje met draagplekken */}
      <div class="abs" style={st(140, 236, 170, 210)}><Beeld r={portret(w)} standaard="wezen/trol" w={170} h={210} gloed="rgba(240,198,118,.18)" /></div>
      {(Object.keys(SLOTPLEK) as Slot[]).map((slot) => {
        const [x, y, label] = SLOTPLEK[slot];
        const item = w.slots[slot];
        const d = item ? c.voorwerpen[item] : undefined;
        return (
          <div key={slot}>
            <p class="abs letter" style={st(x, y - 24)}>{label}</p>
            <div class={`vak groot ${keuze && "slot" in keuze && keuze.slot === slot ? "gekozen" : ""}`} data-drop={`slot:${slot}`} style={st(x, y)}
              onPointerDown={(e) => item && begin(e, { van: "slot", slot, item, gx: 0, gy: 0 })}
              onClick={() => setKeuze(item ? { slot } : null)}>
              {d && <Beeld r={d.beeld} w={56} op="donker" />}
            </div>
          </div>
        );
      })}
      {/* gordel */}
      <p class="abs letter" style={st(56, 556)}>gordel</p>
      {w.gordel.map((soort, i) => {
        const d = soort ? c.voorwerpen[soort] : undefined;
        const n = soort ? w.rugzak.filter((x) => x.item === soort).length : 0;
        return (
          <div key={i} class={`vak ${d && n ? "" : "leeg"} ${keuze && "vak" in keuze && keuze.vak === i ? "gekozen" : ""}`} data-drop={`gordel:${i}`} style={st(56 + i * 76, 580)}
            onPointerDown={(e) => soort && begin(e, { van: "gordel", vak: i, item: soort, gx: 0, gy: 0 })}
            onClick={() => setKeuze(soort ? { vak: i } : null)}>
            {d ? <><Beeld r={d.beeld} w={50} op="donker" /><span class="tel">{n}</span></> : <span class="letter" style={{ fontSize: "22px", opacity: 0.6 }}>+</span>}
          </div>
        );
      })}
      {/* het raster */}
      <p class="abs letter" style={{ ...st(X0, 52), fontSize: "18px" }}>Rugzak <span style={{ color: "#b8b1a5" }}>40 vakken · wat past, past</span></p>
      <div class="raster" data-drop="raster" style={st(X0, Y0, RASTER.b * CEL, RASTER.h * CEL)} />
      {w.rugzak.map((stuk) => {
        const [b, h] = vorm(c, stuk.item, stuk.gedraaid);
        const d = c.voorwerpen[stuk.item]!;
        const sleept = sleep?.bezig && sleep.stuk?.id === stuk.id;
        return (
          <div key={stuk.id} class={`stuk ${keuze && "stuk" in keuze && keuze.stuk === stuk.id ? "gekozen" : ""} ${sleept ? "weg" : ""}`}
            style={st(X0 + stuk.x * CEL + 3, Y0 + stuk.y * CEL + 3, b * CEL - 6, h * CEL - 6)}
            onPointerDown={(e) => {
              const p = opVel(e.clientX, e.clientY);
              begin(e, { van: "rugzak", stuk, item: stuk.item, gx: Math.floor((p.x - 14 - X0) / CEL) - stuk.x, gy: Math.floor((p.y - 14 - Y0) / CEL) - stuk.y });
            }}
            onClick={() => setKeuze({ stuk: stuk.id })}>
            <span style={stuk.gedraaid && !isFles(d.beeld) ? { transform: "rotate(90deg)" } : undefined}><Beeld r={d.beeld} w={Math.min(b, h) * CEL - 14} op="donker" /></span>
          </div>
        );
      })}
      {/* geven: sleep naar een held */}
      <p class="abs letter" style={st(X0, 534)}>geven aan · of tik om zijn rugzak te zien</p>
      {vrienden.map((v, i) => (
        <div key={v.id} class="lijst rond ik geef knop" data-drop={`held:${v.id}`} style={st(X0 + i * 112, 560, 80, 80)} onClick={() => { setWie(v.id); setKeuze(null); }}>
          <Beeld r={portret(v)} standaard="wezen/trol" w={60} h={60} gloed="rgba(0,0,0,0)" vul="#3a3027" />
          <span class="geefnaam">{v.naam}</span>
        </div>
      ))}
      <div class="onderbalk">
        {info ? <><p class="t">{info.naam}</p><p class="r">{info.tekst}</p></> : <><p class="t">{w.naam}</p><p class="r">Tik een voorwerp om te zien wat het doet.</p></>}
        <OnderKnoppen knoppen={knoppen} />
        <p class="hint">sleep om te verplaatsen, te dragen of te geven</p>
      </div>
      {sleep?.bezig && (() => {
        const [b, h] = vorm(c, sleep.item, sleep.stuk?.gedraaid);
        const d = c.voorwerpen[sleep.item]!;
        return (
          <div class="stuk zweeft" style={st(sleep.x - 14 - (sleep.gx + 0.5) * CEL, sleep.y - 14 - (sleep.gy + 0.5) * CEL, b * CEL - 6, h * CEL - 6)}>
            <Beeld r={d.beeld} w={Math.min(b, h) * CEL - 14} op="donker" />
          </div>
        );
      })()}
    </div>
  );
}

/** knoppen rechts in de onderbalk: wat je met het gekozen ding doet */
function OnderKnoppen({ knoppen }: { knoppen: Knop[] }) {
  if (!knoppen.length) return null;
  return (
    <div class="onderknoppen">
      {knoppen.map((k) => <div key={k.tekst} class="lijnknop rel" onClick={(e) => { e.stopPropagation(); k.doe(); }}>{k.tekst}</div>)}
    </div>
  );
}

// ================================================================ monster kiezen (carrousel)
/** lange namen kleiner, nooit onder 16 px (CLAUDE.md §2); een zacht afbreekstreepje mag breken */
const naamMaat = (naam: string) => { const n = naam.replace(/\u00ad/g, "").length; return n <= 9 ? "" : n <= 12 ? "naam-m" : "naam-s"; };
export function Carrousel({ sluit }: { sluit: () => void }) {
  const [groep, setGroep] = useState(GROEPEN[0]?.id ?? "");
  const soorten = (GROEPEN.find((g) => g.id === groep)?.soorten ?? []).map((id) => [id, c.wezens[id]!] as const);
  const [gekozen, setGekozen] = useState(soorten[0]?.[0] ?? "");
  const s = sessie.stand;
  const nu = useInschatting(s);
  // per soort: hoe wordt het gevecht als hij erbij komt? Eén voor één uitrekenen, zodat het scherm meteen open is.
  const [met, setMet] = useState<Record<string, Inschatting | null>>({});
  useEffect(() => {
    let stop = false;
    const rij = soorten.map(([id]) => id);
    const volgende = (i: number) => {
      if (stop || i >= rij.length) return;
      const id = rij[i]!;
      const r = schatMetErbij(sessie.stand, c, id);
      setMet((m) => ({ ...m, [id]: r }));
      setTimeout(() => volgende(i + 1), 0);
    };
    setTimeout(() => volgende(0), 30);
    return () => { stop = true; };
  }, [s.log.length, groep]);
  const d = c.wezens[gekozen];
  const zet = () => { if (doe((s, c) => plaatsMonster(s, c, gekozen))) sluit(); };
  return (
    <div class="lijst paneel" style={st(14, 14, 1252, 772)}>
      <Sluit sluit={sluit} />
      <p class="disp pkop">Monster op tafel</p>
      <p class="psub">tik een monster om te zien hoe het gevecht wordt · daarna één tegelijk op tafel</p>
      <div class="abs nu-gevecht" style={st(640, 30)}>
        <span class="letter">nu op tafel</span>{nu ? <ZwaarteLabel z={nu} /> : <span class="psub" style={{ position: "static" }}>nog geen gevecht</span>}
      </div>
      <div class="groeptabs">
        {GROEPEN.map((g) => (
          <div key={g.id} class={`lijnknop rel ${g.id === groep ? "aan" : ""}`} onClick={() => { setGroep(g.id); setGekozen(g.soorten[0] ?? ""); }}>
            {g.naam} <span class="aantal">{g.soorten.length}</span>
          </div>
        ))}
      </div>
      <div class="carrousel">
        {soorten.map(([id, m]) => {
          const n = s.wezens.filter((w) => w.soort === id && levend(w)).length;
          const r = met[id];
          return (
            <div key={id} class={`pk mk rood k-monster ${oud(m.naam)} ${gekozen === id ? "gloei" : ""}`} onClick={() => setGekozen(id)}>
              {n > 0 && <span class="intentie">{n} op tafel</span>}
              <div class="beeld" style={{ background: "radial-gradient(ellipse at 50% 30%,#5a2a1e,#1a100c)", overflow: "hidden" }}><Beeld r={m.beeld} standaard="wezen/trol" w={150} h={146} /></div>
              <p class={`naam ${naamMaat(m.naam)}`}>{m.naam}</p>
              <div class="rij"><Balk nu={m.basis.leven} max={m.basis.leven} w={118} /><span class="getal">{m.basis.leven}</span></div>
              <div class="met-erbij">{r === undefined ? <span class="psub" style={{ position: "static" }}>…</span> : r && <ZwaarteLabel z={r} klein />}</div>
            </div>
          );
        })}
      </div>
      <div class="onderbalk">
        {d && <><p class="t">{d.naam} erbij: {met[gekozen] ? NAAM_ZWAARTE[met[gekozen]!.zwaarte] : "…"}</p>
          <p class="r">{met[gekozen]?.uitleg ?? "Even naspelen…"} · {d.basis.leven} leven, {d.wapen?.naam ?? "vuisten"} {d.wapen?.schade ?? 1} schade{d.basis.mana ? `, ${d.basis.mana} mana` : ""}</p></>}
        {d && <OnderKnoppen knoppen={[{ tekst: `${d.naam} op tafel`, doe: zet }]} />}
        <p class="hint">de app speelt het gevecht onzichtbaar na; Terug haalt een monster weer weg</p>
      </div>
    </div>
  );
}

// ================================================================ spelleider
export function Spelleider({ sluit }: { sluit: () => void }) {
  const [idee, setIdee] = useState(false);
  const [zeker, setZeker] = useState<null | "einde" | "nieuw">(null);
  /** een vraag "Zeker?" met Ja en Nee, in plaats van twee keer tikken */
  const bevestig = (wat: "einde" | "nieuw", label: string, ja: () => void) => zeker === wat
    ? <span class="rij"><span class="letter">Zeker?</span><span class="chip aan knop" onClick={() => { setZeker(null); ja(); }}>Ja</span><span class="chip knop" onClick={() => setZeker(null)}>Nee</span></span>
    : <div class="lijnknop rel" onClick={() => setZeker(wat)}>{label}</div>;
  const s = sessie.stand;
  const helden = s.wezens.filter(isHeld);
  const rij = (y: number, naam: string, uitleg: string, ctl: preact.ComponentChildren) => (
    <div class="instel" style={{ top: `${y}px` }}><div><p class="n">{naam}</p><p class="u">{uitleg}</p></div>{ctl}</div>
  );
  return (
    <div class="lijst paneel" style={st(240, 40, 800, 720)}>
      <Sluit sluit={sluit} />
      <p class="disp pkop">Spelleider</p>
      {rij(84, "Terug", "de laatste stap ongedaan maken", <div class={`lijnknop rel ${sessie.kanTerug ? "" : "uit"}`} onClick={() => { if (sessie.kanTerug) sessie.terug(); }}>Terug</div>)}
      {rij(164, "Goed idee!", "+3 XP voor een slimme of grappige oplossing", idee
        ? <span class="rij">{helden.map((h) => <span key={h.id} class="chip aan knop" onClick={() => { doe((s, c) => goedIdee(s, c, h.id)); setIdee(false); }}>{h.naam}</span>)}</span>
        : <div class="lijnknop rel" onClick={() => setIdee(true)}>Goed idee!</div>)}
      {rij(244, "Doel bereikt", "+5 XP voor elke held", <div class="lijnknop rel" onClick={() => doe((s, c) => doelBereikt(s, c))}>Doel bereikt</div>)}
      {rij(324, "Afstanden", "vakjes, bereik en snelheid; uit = jullie bepalen het aan tafel",
        <span class={`schakel knop ${s.afstanden ? "aan" : ""}`} onClick={() => doe((s) => { s.afstanden = !s.afstanden; return { ok: true }; })} />)}
      {rij(404, "Leveltempo", "hoe snel helden een niveau stijgen",
        <span class="pm"><span class="knop" onClick={() => doe((s) => { s.tempo = Math.max(0.5, s.tempo - 0.5); return { ok: true }; })}>−</span>{s.tempo}×<span class="knop" onClick={() => doe((s) => { s.tempo = Math.min(3, s.tempo + 0.5); return { ok: true }; })}>+</span></span>)}
      {rij(484, "Op de grond", s.grond.length ? s.grond.map((i) => c.voorwerpen[i]?.naam).join(", ") : "niets: alle buit paste",
        s.grond.length ? <span class="rij">{helden.map((h) => <span key={h.id} class="chip knop" onClick={() => doe((s, c) => raapOp(s, c, h.id, 0))}>{h.naam}</span>)}</span> : <span />)}
      {rij(564, "Einde gevecht", "monsters van tafel; helden houden leven, mana, buit en XP",
        bevestig("einde", "Einde gevecht", () => { doe((s, c) => eindeGevecht(s, c)); sluit(); }))}
      <div class="abs" style={st(36, 652)}>{bevestig("nieuw", "Nieuw spel", () => { sessie.nieuwSpel(); sluit(); })}</div>
    </div>
  );
}

// ================================================================ groei: niveau, talentkeuze en waarden
export function Groei({ heldId, sluit }: { heldId: string; sluit: () => void }) {
  const [gekozen, setGekozen] = useState<string | null>(null);
  const s = sessie.stand;
  const w = zoek(s, heldId) as Wezen;
  useEffect(() => {
    if ((w.open ?? 0) > 0 && !w.aanbod?.length) doe((s, c) => biedTalenten(s, c, w.id));
  }, [w.id, w.open]);
  const nodig = nodigXp(s, w);
  return (
    <div class="lijst paneel" style={st(14, 14, 1252, 772)}>
      <Sluit sluit={sluit} />
      <p class="disp pkop">{w.naam} <span class="psub">{isHeld(w) ? `niveau ${w.niveau}` : `volgt ${zoek(s, w.baas)?.naam ?? "zijn baas"} en groeit met hem mee`}</span></p>
      {isHeld(w) && <div class="abs" style={st(36, 96, 420)}>
        <p class="letter">XP {w.xp} van {nodig}</p>
        <div class="inkt" style={{ marginTop: "6px" }}><i style={{ width: `${Math.min(100, ((w.xp ?? 0) / nodig) * 100)}%` }} /></div>
      </div>}
      {(w.open ?? 0) > 0 && w.aanbod?.length ? (
        <>
          <p class="abs disp" style={{ ...st(36, 150), fontSize: "22px", color: "#f0c676" }}>Kies een talent {(w.open ?? 0) > 1 ? `(nog ${w.open})` : ""}</p>
          {w.aanbod.map((id, i) => {
            const t = c.talenten[id]!;
            return (
              <div key={id} class={`pk ak k-talent goud ${oud(t.naam)} ${gekozen === id ? "gloei" : ""} talentkaart`} style={st(36 + i * 190, 196)}
                onClick={() => setGekozen(id)}>
                <span class="ico" style={{ margin: "14px 0 6px" }}><Beeld r={t.beeld} kleur="#8a5a12" w={52} /></span>
                <p class="anaam">{t.naam}</p><p class="atekst">{t.tekst}</p>
              </div>
            );
          })}
        </>
      ) : isHeld(w) && <p class="abs psub" style={st(36, 150, 520)}>Geen talent te kiezen. Bij een nieuw niveau kies je 1 van 3 talentkaarten; dat mag ook later.</p>}
      <p class="abs disp" style={{ ...st(680, 96), fontSize: "22px", color: "#f0c676" }}>Waarden</p>
      {STAT_KEYS.map((k, i) => {
        const v = stat(w, k, c);
        return (
          <div key={k} class="waarde" style={st(680, 136 + i * 66, 540)}>
            <p><span class="n">{NAAM[k]}</span> <b>{fmt(k, v.v)}</b></p>
            <p class="u">{v.uitleg.join(" · ")}</p>
          </div>
        );
      })}
      <div class="onderbalk">
        <p class="t">{gekozen ? c.talenten[gekozen]?.naam : "Groei"}</p>
        <p class="r">{gekozen ? c.talenten[gekozen]?.tekst : "XP krijg je voor monsters, goede ideeën en bereikte doelen."}</p>
        {gekozen && w.aanbod?.includes(gekozen) && <OnderKnoppen knoppen={[{ tekst: `Kies ${c.talenten[gekozen]!.naam}`, doe: () => { doe((s, c) => kiesTalent(s, c, w.id, gekozen)); setGekozen(null); } }]} />}
        <p class="hint">tik een talentkaart om te zien wat hij doet</p>
      </div>
    </div>
  );
}

// ================================================================ logboek (dit gevecht)
export function Logboek({ sluit }: { sluit: () => void }) {
  const s = sessie.stand;
  return (
    <div class="lijst paneel" style={st(200, 40, 880, 720)}>
      <Sluit sluit={sluit} />
      <p class="disp pkop">Logboek van dit gevecht</p>
      <div class="logboek">
        {[...s.log].reverse().map((e, i) => <p key={i} class={e.t === "ronde" || e.t === "start" ? "kopregel" : ""}>{zin(e)}</p>)}
      </div>
    </div>
  );
}
