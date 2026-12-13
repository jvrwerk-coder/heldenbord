/** Kleine interface-onderdelen: plek op het vel, balken, kaartslijtage, initialen. Beelden zelf: zie ./beeld/. */
import type { CSSProperties } from "preact/compat";

/** absolute plek op het vel van 1280 × 800, zoals in de mockups */
export function st(x: number, y: number, w?: number, h?: number): CSSProperties {
  return { left: `${x}px`, top: `${y}px`, ...(w != null ? { width: `${w}px` } : {}), ...(h != null ? { height: `${h}px` } : {}) };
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

/** schermpunt → punt op het vel van 1280 × 800 (het vel is geschaald) */
export function opVel(cx: number, cy: number): { x: number; y: number } {
  const vel = document.querySelector(".vel")!.getBoundingClientRect();
  const k = vel.width / 1280;
  return { x: (cx - vel.left) / k, y: (cy - vel.top) / k };
}
