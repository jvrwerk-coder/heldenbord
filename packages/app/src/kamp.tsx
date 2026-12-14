/**
 * Tussen de gevechten (en events): het kamp. Rusten, de groep bekijken, buit oprapen, talenten kiezen
 * en het volgende gevecht klaarzetten (monsters komen boven op tafel, maar vallen pas aan na "Gevecht beginnen").
 * Ook de overwinning leidt hierheen. Niets is verplicht: je kunt meteen weer een gevecht beginnen.
 */
import { type Wezen, eindeGevecht, isHeld, raapOp, rust, waarde } from "@heldenbord/engine";
import { Balk, st } from "./beelden.tsx";
import { Beeld } from "./beeld/index.ts";
import { content as c, sessie } from "./sessie.ts";
import { doe } from "./App.tsx";

type Open = (heldId: string, paneel: "rugzak" | "groei") => void;

const UITSLAG = { gewonnen: "Het vorige gevecht is gewonnen", verslagen: "De helden zijn net weer wakker", gestopt: "Het vorige gevecht is gestopt" } as const;

export function Kamp({ open }: { open: Open }) {
  const s = sessie.stand;
  const groep = s.wezens.filter((w) => w.kant === "goed");
  const vol = groep.every((w) => w.nu.leven >= waarde(w, "leven", c) && w.nu.mana >= waarde(w, "mana", c));
  const v = s.vorig;
  return (
    <div class="lijst kamp" style={st(32, 446, 980, 330)} onClick={(e) => e.stopPropagation()}>
      <p class="disp kamp-kop">Tussen de gevechten</p>
      <p class="kamp-sub">
        {v ? `${UITSLAG[v.uitslag]}${v.xp ? ` · +${v.xp} XP` : ""}${v.goud ? ` · +${v.goud} goud` : ""}${v.voorwerpen.length ? ` · buit: ${opsomming(v.voorwerpen)}` : ""}.` : "Rust uit, kijk in de rugzakken en zet het volgende gevecht klaar."}
      </p>
      <div class="kamp-groep">
        {groep.map((w) => <Lid key={w.id} w={w} open={open} />)}
      </div>
      {s.grond.length > 0 && (
        <div class="kamp-grond">
          <span class="letter">op de grond</span>
          {s.grond.map((item, i) => (
            <span key={`${item}${i}`} class="chip knop" onClick={() => doe((s, c) => {
              // naar de held met de meeste ruimte die het kan dragen
              for (const h of s.wezens.filter(isHeld)) if (raapOp(s, c, h.id, i).ok) return { ok: true };
              return { ok: false, reden: `${c.voorwerpen[item]?.naam ?? item} past bij niemand.` };
            })}>
              <Beeld r={c.voorwerpen[item]?.beeld} w={22} op="donker" /> {c.voorwerpen[item]?.naam ?? item}
            </span>
          ))}
        </div>
      )}
      <div class={`goudknop rust ${vol ? "uit" : ""}`} onClick={() => doe((s, c) => rust(s, c))}>
        <Beeld r="icoon/blad" w={30} op="donker" kleur="#3a2508" /> Rusten
      </div>
      <p class="kamp-hint">{vol ? "Iedereen is uitgerust." : "Rusten: leven en mana weer vol."} · Zet boven een monster klaar en kies "Gevecht beginnen".</p>
    </div>
  );
}

/** hooguit vijf namen, de rest geteld */
const opsomming = (namen: string[]) => namen.length <= 5 ? namen.join(", ") : `${namen.slice(0, 5).join(", ")} en ${namen.length - 5} meer`;

function Lid({ w, open }: { w: Wezen; open: Open }) {
  const max = waarde(w, "leven", c), mmax = waarde(w, "mana", c);
  const talent = (w.open ?? 0) > 0;
  return (
    <div class={`lijst kamp-lid knop ${talent ? "goud gloei" : ""}`} onClick={() => open(w.id, talent ? "groei" : "rugzak")}>
      <Beeld r={w.beeld} standaard="wezen/trol" w={110} h={96} gloed="rgba(240,198,118,.2)" />
      <p class="letter naam">{w.naam}{w.niveau ? <small> niv. {w.niveau}</small> : null}</p>
      <div class="rij"><Balk nu={w.nu.leven} max={max} w={108} /><span class="getal">{w.nu.leven}/{max}</span></div>
      {mmax > 0 && <div class="rij"><Balk nu={w.nu.mana} max={mmax} soort="mana" w={108} /><span class="getal">{w.nu.mana}/{mmax}</span></div>}
      {talent && <span class="mini-med goud">talent kiezen</span>}
    </div>
  );
}

/** alle monsters verslagen: kort vieren, dan naar het kamp */
export function Gewonnen() {
  return (
    <div class="lijst kamp gewonnen" style={st(32, 446, 980, 330)} onClick={(e) => e.stopPropagation()}>
      <p class="disp kamp-kop">Gewonnen!</p>
      <p class="mb-tekst">Alle monsters zijn verslagen. In het kamp wordt de buit getrokken en verdeeld; wat nergens past, ligt op de grond.</p>
      <div class="mb-knoppen">
        <div class="goudknop rel" onClick={() => doe((s, c) => eindeGevecht(s, c))}>Naar het kamp</div>
        <div class={`lijnknop rel ${sessie.kanTerug ? "" : "uit"}`} onClick={() => { if (sessie.kanTerug) sessie.terug(); }}>Terug</div>
      </div>
    </div>
  );
}
