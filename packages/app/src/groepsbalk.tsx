/**
 * De groepsbalk onderin: één donkere balk met per groepslid een vak. Elk vak is een portret met
 * een dunne verticale levensbalk links en manabalk rechts; effecten zitten als munten half over
 * de bovenrand van het portret. Wie aan de beurt is, krijgt een gloeiend gouden kader.
 * Een vak aantikken opent meteen de rugzak; de gouden groei-munt (talent klaar) opent Groei.
 * Tijdens het kiezen van een doelwit is het vak zelf het doelwit (data-doel).
 */
import type { ComponentChildren } from "preact";
import { type Wezen, levend, waarde } from "@heldenbord/engine";
import { Beeld, portret } from "./beeld/index.ts";
import { content as c } from "./sessie.ts";

export interface GroepsbalkProps {
  leden: Wezen[];
  /** id van wie aan de beurt is (gloeiend kader) */
  beurt?: string | null | undefined;
  /** mag dit lid nu als doelwit gekozen worden? */
  kiesbaar?: (w: Wezen) => boolean;
  opTik: (w: Wezen) => void;
  opTalent: (w: Wezen) => void;
  /** iets extra's op het vak, zoals zwevende schadegetallen */
  extra?: (w: Wezen) => ComponentChildren;
}

const SLECHT = ["ijs", "verdoofd", "gif", "kikker"];
const MAX_MUNTEN = 4;

/** verticale balk: vult van onder naar boven */
function VBalk({ nu, max, soort }: { nu: number; max: number; soort: "leven" | "mana" }) {
  const pct = Math.max(0, Math.min(100, (nu / Math.max(1, max)) * 100));
  return <div class={`gk-vbalk ${soort}`} title={`${nu}/${max}`}><i style={{ height: `${pct}%` }} /></div>;
}

export function Groepsbalk({ leden, beurt, kiesbaar, opTik, opTalent, extra }: GroepsbalkProps) {
  return (
    <div class="groepsbalk" onClick={(e) => e.stopPropagation()}>
      {leden.map((w) => {
        const max = waarde(w, "leven", c), mmax = waarde(w, "mana", c);
        const talenten = w.open ?? 0;
        const fx = w.fx.filter((a) => !c.effecten[a.fx]?.verborgen);
        const cls = ["gk", "knop", w.id === beurt ? "aan-beurt" : "", kiesbaar?.(w) ? "kiesbaar" : "", levend(w) ? "" : "vaag"].join(" ");
        return (
          <div key={w.id} class={cls} data-doel={w.id} title={`${w.naam}${w.niveau ? `, niveau ${w.niveau}` : ""}`} onClick={() => opTik(w)}>
            <VBalk nu={w.nu.leven} max={max} soort="leven" />
            <div class="gk-beeld">
              <Beeld r={portret(w)} standaard="wezen/trol" w={112} h={120} />
            </div>
            <VBalk nu={mmax > 0 ? w.nu.mana : 0} max={mmax} soort="mana" />
            <div class="gk-munten">
              {talenten > 0 && (
                <span class="gk-munt goud" title="Talent kiezen" onClick={(e) => { e.stopPropagation(); opTalent(w); }}>
                  <Beeld r="icoon/groei" w={20} op="donker" kleur="#3a2508" />
                </span>
              )}
              {fx.slice(0, MAX_MUNTEN).map((a) => {
                const d = c.effecten[a.fx]!;
                return (
                  <span key={a.fx} class={`gk-munt ${SLECHT.includes(a.fx) ? "slecht" : ""}`} title={`${d.naam}${a.left != null ? `, nog ${a.left}` : ""}`}>
                    {d.beeld ? <Beeld r={d.beeld} w={20} op="donker" kleur="#e3c07a" /> : d.naam.slice(0, 1)}
                  </span>
                );
              })}
              {fx.length > MAX_MUNTEN && <span class="gk-munt meer">+{fx.length - MAX_MUNTEN}</span>}
            </div>
            {extra?.(w)}
          </div>
        );
      })}
    </div>
  );
}
