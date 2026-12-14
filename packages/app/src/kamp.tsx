/**
 * Tussen de gevechten (en events): het kamp, als omgeving (docs/rustscherm.md).
 * Achter alles een landschap; op de grond tot drie plekken en de buit; onderin de groepsbalk
 * (tik een held = zijn rugzak). Het kampvuur is rusten; de andere plekken krijgen later een functie.
 * Monsters komen boven op tafel, maar vallen pas aan na "Gevecht beginnen". Niets is verplicht.
 */
import { useState } from "preact/hooks";
import { eindeGevecht, rust, waarde } from "@heldenbord/engine";
import { st } from "./beelden.tsx";
import { Beeld } from "./beeld/index.ts";
import { plaatjeUrl } from "./beeld/bank.ts";
import { content as c, sessie } from "./sessie.ts";
import { doe, meld } from "./App.tsx";
import { MAX_PLEKKEN, type Omgeving, landen, naamVan, plekken, useOmgeving, verrassing, zetOmgeving } from "./omgeving.ts";

type Open = (heldId: string, paneel: "rugzak" | "groei" | "buit") => void; // de groep zelf staat in de groepsbalk

const UITSLAG = { gewonnen: "Het vorige gevecht is gewonnen", verslagen: "De helden zijn net weer wakker", gestopt: "Het vorige gevecht is gestopt" } as const;

/** waar de plekken staan (midden van het beeld), naar het aantal */
const PLEK_X: Record<number, number[]> = { 1: [640], 2: [400, 880], 3: [250, 640, 1030] };
const GROND = 626;  // de voet van de plekken: net boven de groepsbalk
const PLEK = 230;   // maat van een plek

/** het landschap achter het hele scherm; staat in App vóór de mist, zodat de mist erover drijft */
export function KampAchtergrond() {
  const o = useOmgeving();
  const url = o.land ? plaatjeUrl(`sfeer/land-${o.land}`) : undefined;
  return (
    <div class={`kamp-land ${o.tijd}`}>
      {url && <div class="kamp-land-beeld" style={{ backgroundImage: `url("${url}")` }} />}
      <div class="kamp-land-waas" />
    </div>
  );
}

export function Kamp({ open }: { open: Open }) {
  const s = sessie.stand;
  const o = useOmgeving();
  const [kiezer, setKiezer] = useState(false);
  const groep = s.wezens.filter((w) => w.kant === "goed");
  const vol = groep.every((w) => w.nu.leven >= waarde(w, "leven", c) && w.nu.mana >= waarde(w, "mana", c));
  const v = s.vorig;
  const rusten = () => {
    if (vol) { meld({ tekst: "Iedereen is al uitgerust.", ic: "blad", soort: "gewoon" }); return; }
    doe((s, c) => rust(s, c)); // de verteller meldt het al
  };
  const tik = (plek: string) => {
    if (plek === "kampvuur") rusten();
    else meld({ tekst: `${naamVan(plek)}: wat je hier kunt doen, komt later.`, ic: "rol", soort: "gewoon" });
  };
  const xs = PLEK_X[o.plekken.length] ?? [];
  // de buit ligt op de grond tussen de plekken
  const buitX = o.plekken.length === 2 ? 640 : o.plekken.length ? 445 : 640;

  return (
    <div class="kamp-scene" onClick={(e) => e.stopPropagation()}>
      <p class="kamp-uitslag">
        {v ? `${UITSLAG[v.uitslag]}${v.xp ? ` · +${v.xp} XP` : ""}${v.goud ? ` · +${v.goud} goud` : ""}${v.voorwerpen.length ? ` · buit: ${opsomming(v.voorwerpen)}` : ""}.` : "Het kamp. Tik een held voor zijn rugzak, of zet boven een monster klaar."}
      </p>

      {o.plekken.map((p, i) => {
        const url = plaatjeUrl(`plek/${p}`);
        return (
          <div key={`${p}${i}`} class={`kamp-plek knop ${p === "kampvuur" ? "vuur" : ""}`} style={st(xs[i]! - PLEK / 2, GROND - PLEK, PLEK, PLEK)} onClick={() => tik(p)}>
            {p === "kampvuur" && <span class="kamp-gloed" />}
            {url ? <img src={url} alt="" draggable={false} /> : <span class="kamp-plek-leeg disp">{naamVan(p)}</span>}
            <span class="kamp-plek-naam">{p === "kampvuur" ? (vol ? "Kampvuur" : "Kampvuur · rusten") : naamVan(p)}</span>
          </div>
        );
      })}

      {s.grond.length > 0 && (
        <div class="kamp-buit knop" style={st(buitX - 46, GROND - 92, 92, 92)} onClick={() => open(groep[0]?.id ?? "", "buit")}>
          <Beeld r="icoon/buidel" w={78} op="donker" />
          <span class="kamp-buit-tal">{s.grond.length}</span>
          <span class="kamp-plek-naam">Buit</span>
        </div>
      )}

      <div class="kamp-knoppen">
        <div class={`goudknop rust ${vol ? "uit" : ""}`} onClick={rusten}><Beeld r="icoon/blad" w={26} op="donker" kleur="#3a2508" /> Rusten</div>
        <div class="lijnknop rel omgeving" onClick={() => setKiezer(true)}>Omgeving</div>
      </div>

      {kiezer && <Kiezer o={o} sluit={() => setKiezer(false)} />}
    </div>
  );
}

/** hooguit vijf namen, de rest geteld */
const opsomming = (namen: string[]) => namen.length <= 5 ? namen.join(", ") : `${namen.slice(0, 5).join(", ")} en ${namen.length - 5} meer`;

/** de omgeving samenstellen: landschap, tot drie plekken (links → rechts, in de volgorde van aantikken), tijd */
function Kiezer({ o, sluit }: { o: Omgeving; sluit: () => void }) {
  const zet = (d: Partial<Omgeving>) => zetOmgeving({ ...o, ...d });
  const wissel = (p: string) => {
    if (o.plekken.includes(p)) zet({ plekken: o.plekken.filter((x) => x !== p) });
    else zet({ plekken: [...o.plekken, p].slice(-MAX_PLEKKEN) }); // vol: de eerste valt af
  };
  return (
    <div class="lijst paneel omgeving-kiezer" style={st(160, 40, 960, 720)} onClick={(e) => e.stopPropagation()}>
      <div class="lijst rond ik knop sluit" onClick={sluit}><span style={{ fontSize: "26px", color: "#e3c07a" }}>×</span></div>
      <p class="disp pkop">Omgeving</p>

      <p class="ok-kop letter">Landschap</p>
      <div class="ok-rij">
        {landen().map((l) => (
          <div key={l} class={`ok-land knop ${o.land === l ? "aan" : ""}`} onClick={() => zet({ land: l })}>
            <div class="ok-land-beeld" style={{ backgroundImage: `url("${plaatjeUrl(`sfeer/land-${l}`)}")` }} />
            <span>{naamVan(l)}</span>
          </div>
        ))}
        <div class={`ok-land knop ${o.land === "" ? "aan" : ""}`} onClick={() => zet({ land: "" })}>
          <div class="ok-land-beeld geen" /><span>Alleen mist</span>
        </div>
      </div>

      <p class="ok-kop letter">Plekken <small>tot {MAX_PLEKKEN}, van links naar rechts in de volgorde waarin je ze kiest</small></p>
      <div class="ok-plekken">
        {plekken().map((p) => {
          const nr = o.plekken.indexOf(p);
          return (
            <div key={p} class={`ok-plek knop ${nr >= 0 ? "aan" : ""}`} onClick={() => wissel(p)}>
              <img src={plaatjeUrl(`plek/${p}`)} alt="" draggable={false} />
              <span>{naamVan(p)}</span>
              {nr >= 0 && <i class="ok-nr">{nr + 1}</i>}
            </div>
          );
        })}
      </div>

      <div class="ok-onder">
        <span class="letter">Tijd</span>
        {(["schemer", "nacht"] as const).map((t) => (
          <span key={t} class={`chip knop ${o.tijd === t ? "aan" : ""}`} onClick={() => zet({ tijd: t })}>{t === "schemer" ? "Schemer" : "Nacht"}</span>
        ))}
        <div class="lijnknop ok-verras" onClick={() => zetOmgeving(verrassing())}>Verras ons</div>
        <div class="goudknop ok-klaar" onClick={sluit}>Klaar</div>
      </div>
    </div>
  );
}

/** alle monsters verslagen: kort vieren, dan naar het kamp */
export function Gewonnen() {
  return (
    <div class="lijst kamp gewonnen" style={st(32, 430, 1216, 196)} onClick={(e) => e.stopPropagation()}>
      <p class="disp kamp-kop">Gewonnen!</p>
      <p class="mb-tekst">Alle monsters zijn verslagen. In het kamp ligt de buit klaar: tik aan wat je wilt hebben.</p>
      <div class="mb-knoppen">
        <div class="goudknop rel" onClick={() => doe((s, c) => eindeGevecht(s, c))}>Naar het kamp</div>
        <div class={`lijnknop rel ${sessie.kanTerug ? "" : "uit"}`} onClick={() => { if (sessie.kanTerug) sessie.terug(); }}>Terug</div>
      </div>
    </div>
  );
}
