/**
 * Het buitscherm: aan het einde van het gevecht ligt de buit klaar (s.grond).
 * Kies boven wie iets krijgt, tik een voorwerp aan en het gaat in zijn rugzak.
 * Wat je laat liggen, blijft in het kamp klaarliggen; "Alles verdelen" deelt de rest uit naar wie de meeste ruimte heeft.
 */
import { useState } from "preact/hooks";
import { isHeld, raapOp, verdeelGrond, vrijeVakken } from "@heldenbord/engine";
import { st } from "./beelden.tsx";
import { Beeld } from "./beeld/index.ts";
import { content as c, sessie } from "./sessie.ts";
import { doe } from "./App.tsx";

/** randkleur per soort buit: gewoon, betoverd, legendarisch, boek */
function zeldzaamheid(item: string): string {
  const g = (c as { buitInfo?: Record<string, { groep: string }> }).buitInfo?.[item]?.groep ?? "";
  if (g === "legendarisch") return "legendarisch";
  if (g.endsWith(":betoverd")) return "betoverd";
  if (g === "boek" || g.startsWith("rol:")) return "magisch";
  if (g === "edelsteen" || g === "snuisterij") return "kostbaar";
  return "";
}

export function Buitscherm({ sluit }: { sluit: () => void }) {
  const s = sessie.stand;
  const helden = s.wezens.filter(isHeld);
  const [wieId, setWie] = useState(helden[0]?.id ?? "");
  const [laatst, setLaatst] = useState<{ t: string; r: string } | null>(null);
  const wie = helden.find((h) => h.id === wieId) ?? helden[0];
  const goud = s.vorig?.goud ?? 0;

  function pak(i: number) {
    const item = s.grond[i];
    const d = item ? c.voorwerpen[item] : undefined;
    if (!wie || !d) return;
    if (doe((s, c) => raapOp(s, c, wie.id, i))) setLaatst({ t: `${wie.naam} pakt ${d.naam}`, r: d.tekst });
  }

  return (
    <div class="lijst paneel buitscherm" style={st(14, 14, 1252, 772)}>
      <div class="lijst rond ik knop sluit" onClick={sluit}><span style={{ fontSize: "26px", color: "#e3c07a" }}>×</span></div>
      <p class="disp pkop">Buit</p>
      <p class="psub">{goud ? `+${goud} goud voor de groep · ` : ""}{s.grond.length ? `${s.grond.length} voorwerpen` : "alles is verdeeld"}</p>

      <p class="abs letter" style={{ ...st(560, 30), fontSize: "15px" }}>tik een voorwerp: het gaat naar</p>
      <div class="buit-helden" style={st(560, 54, 640, 96)}>
        {helden.map((h) => (
          <div key={h.id} class={`buit-held knop ${h.id === wie?.id ? "gekozen" : ""}`} onClick={() => setWie(h.id)}>
            <span class="lijst rond ik"><Beeld r={h.beeld} standaard="wezen/trol" w={56} h={56} gloed="rgba(0,0,0,0)" vul="#3a3027" /></span>
            <span class="buit-held-naam">{h.naam}</span>
            <span class="buit-held-vrij">{vrijeVakken(h, c)} vrij</span>
          </div>
        ))}
      </div>

      <div class="buit-raster" style={st(36, 170, 1180, 400)}>
        {s.grond.length === 0 && <p class="buit-leeg">Niets meer om te pakken.</p>}
        {s.grond.map((item, i) => {
          const d = c.voorwerpen[item];
          return (
            <div key={`${item}${i}`} class={`buit-stuk knop ${zeldzaamheid(item)}`} onClick={() => pak(i)}>
              <span class="buit-ico"><Beeld r={d?.beeld} w={72} op="donker" /></span>
              <span class="buit-naam">{d?.naam ?? item}</span>
            </div>
          );
        })}
      </div>

      <div class={`lijnknop buit-knop ${s.grond.length ? "" : "uit"}`} style={st(760, 596, 210, 56)}
        onClick={() => { if (s.grond.length && doe((s, c) => verdeelGrond(s, c))) setLaatst({ t: "Verdeeld", r: "naar wie de meeste ruimte had; wat nergens past, blijft liggen" }); }}>
        Alles verdelen
      </div>
      <div class="goudknop buit-knop" style={st(990, 596, 210, 56)} onClick={sluit}>{s.grond.length ? "Laten liggen" : "Klaar"}</div>

      <div class="onderbalk">
        {laatst ? <><p class="t">{laatst.t}</p><p class="r">{laatst.r}</p></>
          : <><p class="t">{wie?.naam ?? ""}</p><p class="r">Kies wie iets krijgt en tik aan wat in zijn rugzak moet.</p></>}
        <p class="hint">wat blijft liggen, vind je terug in het kamp</p>
      </div>
    </div>
  );
}
