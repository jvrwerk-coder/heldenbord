/** Gedeelde beelden (CLAUDE.md: hergebruik): lijn-iconen, silhouetten, flessen, balken en kaartslijtage. */
import type { CSSProperties } from "preact/compat";
import beelden from "./stijl/beelden.json";
import flessen from "./stijl/flessen.json";

const ICOON = beelden.icoon as Record<string, string>;
const SIL = beelden.sil as Record<string, string>;
const FLES = flessen as Record<string, string>;

/** absolute plek op het vel van 1280 × 800, zoals in de mockups */
export function st(x: number, y: number, w?: number, h?: number): CSSProperties {
  return { left: `${x}px`, top: `${y}px`, ...(w != null ? { width: `${w}px` } : {}), ...(h != null ? { height: `${h}px` } : {}) };
}

export function Icoon({ naam, kleur = "#24170c", maat = 48, dik = 2.2 }: { naam?: string; kleur?: string; maat?: number; dik?: number }) {
  const d = ICOON[naam ?? ""] ?? ICOON.d20!;
  return (
    <svg width={maat} height={maat} viewBox="-24 -24 48 48" aria-hidden="true">
      <path d={d} fill="none" stroke={kleur} stroke-width={dik} stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export function Sil({ naam, w, h, gloed = "rgba(208,87,74,.35)", vul = "#14100d" }: { naam?: string; w: number; h: number; gloed?: string; vul?: string }) {
  const d = SIL[naam ?? ""] ?? SIL.trol!;
  const id = `g${naam}${w}${h}`;
  return (
    <svg width={w} height={h} viewBox="-80 -80 160 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="50%" cy="35%" r="60%">
          <stop offset="0" stop-color={gloed} />
          <stop offset="1" stop-color="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
      <rect x="-80" y="-80" width="160" height="170" fill={`url(#${id})`} />
      <path d={d} fill={vul} stroke="rgba(240,198,118,.25)" stroke-width="1.5" />
    </svg>
  );
}

/** drankfles (vorm × kleur), uit dezelfde tekening als de mockup */
export function Fles({ soort, maat = 52 }: { soort: string; maat?: number }) {
  const svg = (FLES[soort] ?? FLES.leven1!).replace('width="100" height="100"', `width="${maat}" height="${maat}"`);
  return <span class="fles" style={{ display: "inline-flex", width: `${maat}px`, height: `${maat}px` }} dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** een voorwerp: fles als het een drank is, anders het lijn-icoon */
export function Ding({ ic, fles, maat = 52, kleur = "#d8cfbf" }: { ic?: string; fles?: string; maat?: number; kleur?: string }) {
  return fles ? <Fles soort={fles} maat={maat} /> : <Icoon naam={ic} kleur={kleur} maat={maat - 8} dik={2} />;
}

/** liggende balk, traploos zoals in Morrowind; verlies = het lichte stuk dat net weg is */
export function Balk({ nu, max, soort = "", verlies = 0, w }: { nu: number; max: number; soort?: string; verlies?: number; w?: number }) {
  const pct = (n: number) => `${Math.max(0, Math.min(100, (n / Math.max(1, max)) * 100))}%`;
  return (
    <div class={`balk ${soort}`} style={w ? { width: `${w}px` } : undefined}>
      {verlies > 0 && <i class="verlies" style={{ width: pct(nu + verlies) }} />}
      <i style={{ width: pct(nu) }} />
    </div>
  );
}

/** staande balk naast het portret, zoals MM7 */
export function VBalk({ x, y, h, nu, max, soort = "", verlies = 0 }: { x: number; y: number; h: number; nu: number; max: number; soort?: string; verlies?: number }) {
  const pct = (n: number) => `${Math.max(0, Math.min(100, (n / Math.max(1, max)) * 100))}%`;
  return (
    <div class={`vbalk ${soort}`} style={st(x, y, undefined, h)}>
      {verlies > 0 && <i class="verlies" style={{ height: pct(nu + verlies) }} />}
      <i style={{ height: pct(nu) }} />
    </div>
  );
}

/** slijtage en rafelrand van een kaart, vast per naam (zelfde formule als de mockup) */
export function oud(naam: string): string {
  let h = 0;
  for (let i = 0; i < naam.length; i++) h += (i + 1) * naam.charCodeAt(i);
  return `sl${(h % 6) + 1}` + ["", " r2", " r3"][Math.floor(h / 6) % 3];
}

/** initialen voor de beurtvolgorde: "Trol 1" → "T1", "Strijder" → "S" */
export function initialen(naam: string): string {
  const delen = naam.split(" ");
  const nr = delen.length > 1 && /^\d+$/.test(delen[delen.length - 1]!) ? delen.pop()! : "";
  return (delen[0]!.slice(0, delen[0]!.startsWith("IJ") ? 2 : 1) + nr).slice(0, 3);
}
