/**
 * <Beeld r={…} w={…} />: het enige onderdeel dat beelden tekent.
 * Het kiest de beste bron (echt plaatje > SVG > terugval) en legt de variant erover.
 * De rest van de app weet dus niet of iets een tekening of een plaatje is; betere graphics = alleen bestanden toevoegen.
 */
import type { BeeldRef } from "@heldenbord/engine";
import { bron, soortVan, variant } from "./bank.ts";
import { TINTEN } from "./tinten.ts";

export type Ondergrond = "papier" | "donker";

export interface BeeldProps {
  r: BeeldRef | undefined;
  w: number;
  h?: number;
  /** waar het op staat: bepaalt de lijnkleur van iconen */
  op?: Ondergrond;
  /** vaste lijnkleur (een tint uit de content gaat voor) */
  kleur?: string;
  dik?: number;
  /** silhouet: gloed erachter en vulkleur */
  gloed?: string;
  vul?: string;
  /** draaien in graden (rugzak) */
  draai?: number;
  /** sleutel als r leeg is */
  standaard?: string;
  class?: string;
}

const STANDAARD_LIJN: Record<Ondergrond, string> = { papier: "#24170c", donker: "#d8cfbf" };

/**
 * Zachte schaduw onder echte plaatjes (een vleugje ambient occlusion): een strakke donkere rand
 * vlak onder het beeld plus een wijde zachte. Zo liggen alle AI-beelden op dezelfde manier op de
 * ondergrond, ook al heeft de generator er zelf geen schaduw in getekend (dat vragen de prompts).
 * Wezens staan altijd in een donker venster; zij krijgen daarnaast een schaduwplek onder de voeten.
 */
const SCHADUW: Record<Ondergrond, string> = {
  papier: "drop-shadow(0 1px 1px rgba(36,23,12,.45)) drop-shadow(0 3px 5px rgba(36,23,12,.22))",
  donker: "drop-shadow(0 1px 1px rgba(0,0,0,.75)) drop-shadow(0 4px 7px rgba(0,0,0,.5))",
};

export function Beeld({ r, w, h = w, op = "papier", kleur, dik = 2.2, gloed, vul = "#14100d", draai = 0, standaard, class: cls }: BeeldProps) {
  const v = variant(r, standaard);
  const t = v.tint ? TINTEN[v.tint] : undefined;
  const b = bron(v.van);
  const m = v.maat ?? 1;
  const sx = v.spiegel ? -m : m;
  const wezen = soortVan(v.van) === "wezen";
  const omhul = { width: `${w}px`, height: `${h}px`, ...(draai ? { transform: `rotate(${draai}deg)` } : {}) };

  let binnen: preact.ComponentChildren = null;
  if (b.vorm === "plaatje") {
    const filter = [t?.filter, SCHADUW[wezen ? "donker" : op]].filter(Boolean).join(" ");
    binnen = (
      <>
        {wezen && <span class="bld-grond" style={{ width: `${Math.round(w * 0.6 * m)}px`, height: `${Math.round(w * 0.6 * m * 0.16)}px` }} />}
        <img src={b.url} alt="" draggable={false} class="bld-img"
          style={{ transform: `scale(${sx}, ${m})`, transformOrigin: wezen ? "50% 100%" : "50% 50%", filter }} />
      </>
    );
  } else if (b.vorm === "lijn") {
    const lijn = t ? (op === "papier" ? t.inkt : t.licht) : (kleur ?? STANDAARD_LIJN[op]);
    binnen = (
      <svg width={w} height={h} viewBox="-24 -24 48 48" aria-hidden="true">
        <path d={b.d} transform={`scale(${sx} ${m})`} fill="none" stroke={lijn} stroke-width={dik / m} stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    );
  } else if (b.vorm === "silhouet") {
    const gl = t?.gloed ?? gloed ?? "rgba(208,87,74,.35)";
    const id = `g${Math.abs(hash(v.van + gl + w + h))}`;
    binnen = (
      <svg width={w} height={h} viewBox="-80 -80 160 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <defs>
          <radialGradient id={id} cx="50%" cy="35%" r="60%">
            <stop offset="0" stop-color={gl} />
            <stop offset="1" stop-color="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>
        <rect x="-80" y="-80" width="160" height="170" fill={`url(#${id})`} />
        <path d={b.d} transform={`translate(0 90) scale(${sx} ${m}) translate(0 -90)`} fill={vul} stroke={t?.rand ?? "rgba(240,198,118,.25)"} stroke-width={1.5 / m} />
      </svg>
    );
  } else if (b.vorm === "fles") {
    const svg = b.svg.replace('width="100" height="100"', `width="${w}" height="${h}"`);
    binnen = <span class="bld-fles" style={{ transform: m !== 1 || v.spiegel ? `scale(${sx}, ${m})` : undefined }} dangerouslySetInnerHTML={{ __html: svg }} />;
  }

  const tk = v.teken ? Math.round(Math.min(w, h) * 0.42) : 0;
  return (
    <span class={`bld ${cls ?? ""}`} style={omhul}>
      {binnen}
      {v.teken && (
        <span class="bld-teken" style={{ width: `${tk}px`, height: `${tk}px` }}>
          <Beeld r={v.teken} w={tk * 0.8} op="donker" kleur="#f0c676" dik={2.6} />
        </span>
      )}
    </span>
  );
}

function hash(s: string): number {
  let x = 0;
  for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0;
  return x;
}

/** is dit een drankfles (die draai je niet in de rugzak) */
export const isFles = (r: BeeldRef | undefined) => !!r && variant(r).van.startsWith("fles/");
