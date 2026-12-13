/**
 * Beeldenoverzicht (open met #beelden achter de URL).
 * Per basisbeeld: hoe vaak de content het gebruikt (met welke variant) en of er al een echt plaatje is.
 * Bovenaan staat wat het meeste oplevert om te maken: één goed plaatje verbetert dan alles wat erop leunt.
 */
import type { BeeldRef } from "@heldenbord/engine";
import { content as c } from "../sessie.ts";
import { alleSleutels, heeftPlaatje, variant } from "./bank.ts";
import { Beeld } from "./Beeld.tsx";
import { TINTEN } from "./tinten.ts";

interface Gebruik { waar: string; naam: string; r: BeeldRef }

function gebruikers(): Map<string, Gebruik[]> {
  const kaart = new Map<string, Gebruik[]>();
  const voeg = (waar: string, naam: string, r: BeeldRef | undefined) => {
    if (!r) return;
    const v = variant(r);
    for (const k of [v.van, ...(v.teken ? [v.teken] : [])]) {
      if (!kaart.has(k)) kaart.set(k, []);
      kaart.get(k)!.push({ waar, naam, r: k === v.van ? r : k });
    }
  };
  for (const d of Object.values(c.wezens)) voeg("wezen", d.naam, d.beeld);
  for (const d of Object.values(c.voorwerpen)) voeg("voorwerp", d.naam, d.beeld);
  for (const d of Object.values(c.acties)) voeg("actie", d.naam, d.beeld);
  for (const d of Object.values(c.talenten)) voeg("talent", d.naam, d.beeld);
  for (const d of Object.values(c.effecten)) voeg("toestand", d.naam, d.beeld);
  return kaart;
}

export function Beeldenoverzicht() {
  const g = gebruikers();
  const rijen = alleSleutels().map((k) => ({ k, lijst: g.get(k) ?? [] })).sort((a, b) => b.lijst.length - a.lijst.length || a.k.localeCompare(b.k));
  const dingen = [...g.values()].reduce((n, l) => n + l.length, 0);
  const echt = rijen.filter((r) => heeftPlaatje(r.k)).length;
  return (
    <div class="overzicht">
      <h1 class="disp">Beelden</h1>
      <p class="u">
        {rijen.length} basisbeelden dragen {dingen} keer iets in de content · {echt} hebben al een echt plaatje.
        Een plaatje maken = <code>src/beeld/img/&lt;soort&gt;/&lt;naam&gt;.webp</code> neerzetten; het vervangt de tekening overal, mét de varianten.
      </p>
      <h2 class="disp">Tinten</h2>
      <div class="ov-tinten">
        {Object.keys(TINTEN).map((t) => (
          <div key={t} class="ov-tint">
            <Beeld r={{ van: "wezen/trol", tint: t }} w={70} h={70} />
            <Beeld r={{ van: "icoon/zwaard", tint: t }} w={40} op="donker" />
            <span>{t}</span>
          </div>
        ))}
      </div>
      <h2 class="disp">Basisbeelden, meest gebruikt eerst</h2>
      {rijen.map(({ k, lijst }) => (
        <div key={k} class="ov-rij">
          <div class="ov-basis">
            <Beeld r={k} w={64} op="donker" gloed="rgba(240,198,118,.25)" />
            <p><b>{k}</b><br /><span class={heeftPlaatje(k) ? "goed" : "u"}>{heeftPlaatje(k) ? "echt plaatje" : "tekening"}</span> · {lijst.length}×</p>
          </div>
          <div class="ov-gebruik">
            {lijst.map((u, i) => (
              <div key={i} class="ov-ding" title={JSON.stringify(u.r)}>
                <Beeld r={u.r} w={48} op="donker" gloed="rgba(240,198,118,.2)" />
                <span>{u.naam}</span><span class="u">{u.waar}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      <p class="u" style={{ marginTop: "30px" }}><a href="#" style={{ color: "#f0c676" }}>terug naar het spel</a></p>
    </div>
  );
}
