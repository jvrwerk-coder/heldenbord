/**
 * Het buitscherm: aan het einde van het gevecht ligt de buit klaar (s.grond).
 * Sleep een voorwerp naar een held, of kies boven wie iets krijgt en tik het voorwerp aan: het gaat in zijn rugzak.
 * Wat je laat liggen, blijft in het kamp klaarliggen; "Alles verdelen" deelt de rest uit naar wie de meeste ruimte heeft.
 */
import { useEffect, useRef, useState } from "preact/hooks";
import { isHeld, raapOp, verdeelGrond, vrijeVakken } from "@heldenbord/engine";
import { opVel, st } from "./beelden.tsx";
import { Beeld, portret } from "./beeld/index.ts";
import { content as c, sessie } from "./sessie.ts";
import { doe } from "./App.tsx";

interface Sleep { i: number; x: number; y: number; sx: number; sy: number; bezig: boolean; doel: string | null }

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

  const [sleep, setSleep] = useState<Sleep | null>(null);
  const sleepRef = useRef<Sleep | null>(null);
  sleepRef.current = sleep;

  function pak(i: number, heldId = wie?.id) {
    const item = s.grond[i];
    const d = item ? c.voorwerpen[item] : undefined;
    const h = helden.find((x) => x.id === heldId);
    if (!h || !d) return;
    if (doe((s, c) => raapOp(s, c, h.id, i))) { setLaatst({ t: `${h.naam} pakt ${d.naam}`, r: d.tekst }); setWie(h.id); }
  }

  // slepen naar een held; loslaten zonder te bewegen is aantikken
  useEffect(() => {
    const beweeg = (e: PointerEvent) => {
      const d = sleepRef.current;
      if (!d) return;
      const p = opVel(e.clientX, e.clientY);
      const doel = (document.elementsFromPoint(e.clientX, e.clientY).find((el) => (el as HTMLElement).dataset?.held) as HTMLElement | undefined)?.dataset.held ?? null;
      setSleep({ ...d, x: p.x, y: p.y, bezig: d.bezig || Math.hypot(p.x - d.sx, p.y - d.sy) > 8, doel });
    };
    const los = () => {
      const d = sleepRef.current;
      setSleep(null);
      if (!d) return;
      if (!d.bezig) pak(d.i);
      else if (d.doel) pak(d.i, d.doel);
    };
    window.addEventListener("pointermove", beweeg);
    window.addEventListener("pointerup", los);
    return () => { window.removeEventListener("pointermove", beweeg); window.removeEventListener("pointerup", los); };
  });

  return (
    <div class="lijst paneel buitscherm" style={st(14, 14, 1252, 772)}>
      <div class="lijst rond ik knop sluit" onClick={sluit}><span style={{ fontSize: "26px", color: "#e3c07a" }}>×</span></div>
      <p class="disp pkop">Buit</p>
      <p class="psub">{goud ? `+${goud} goud voor de groep · ` : ""}{s.grond.length ? `${s.grond.length} voorwerpen` : "alles is verdeeld"}</p>

      <p class="abs letter" style={{ ...st(560, 30), fontSize: "15px" }}>sleep hierheen, of tik aan voor de gekozen held</p>
      <div class="buit-helden" style={st(560, 54, 640, 96)}>
        {helden.map((h) => (
          <div key={h.id} data-held={h.id} class={`buit-held knop ${h.id === wie?.id ? "gekozen" : ""} ${sleep?.bezig && sleep.doel === h.id ? "doel" : ""}`} onClick={() => setWie(h.id)}>
            <span class="lijst rond ik"><Beeld r={portret(h)} standaard="wezen/trol" w={56} h={56} gloed="rgba(0,0,0,0)" vul="#3a3027" /></span>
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
            <div key={`${item}${i}`} class={`buit-stuk knop ${zeldzaamheid(item)} ${sleep?.bezig && sleep.i === i ? "weg" : ""}`}
              onPointerDown={(e) => { const p = opVel(e.clientX, e.clientY); setSleep({ i, x: p.x, y: p.y, sx: p.x, sy: p.y, bezig: false, doel: null }); }}>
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

      {sleep?.bezig && (
        <div class={`buit-stuk zwevend ${zeldzaamheid(s.grond[sleep.i] ?? "")}`} style={st(sleep.x - 14 - 65, sleep.y - 14 - 71)}>
          <span class="buit-ico"><Beeld r={c.voorwerpen[s.grond[sleep.i] ?? ""]?.beeld} w={72} op="donker" /></span>
          <span class="buit-naam">{c.voorwerpen[s.grond[sleep.i] ?? ""]?.naam}</span>
        </div>
      )}

      <div class="onderbalk">
        {laatst ? <><p class="t">{laatst.t}</p><p class="r">{laatst.r}</p></>
          : <><p class="t">{wie?.naam ?? ""}</p><p class="r">Sleep een voorwerp naar een held, of kies een held en tik aan wat in zijn rugzak moet.</p></>}
        <p class="hint">sleep naar een held of tik aan · wat blijft liggen, vind je terug in het kamp</p>
      </div>
    </div>
  );
}
