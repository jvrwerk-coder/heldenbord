/**
 * De rugzak als MM7-raster: 8 × 5 = 40 vakken, voorwerpen hebben een vorm.
 * Wat niet past, weigert (CLAUDE.md §5.10).
 */
import type { Content, GameState, Stuk, Wezen } from "./model.ts";

export const RASTER = { b: 8, h: 5 } as const;

export function vorm(c: Content, item: string, gedraaid = false): [number, number] {
  const [b, h] = c.voorwerpen[item]?.vorm ?? [1, 1];
  return gedraaid ? [h, b] : [b, h];
}

/** welke vakken bezet zijn (optioneel zonder één stuk, voor verplaatsen) */
export function bezet(w: Wezen, c: Content, behalve?: string): boolean[][] {
  const g = Array.from({ length: RASTER.h }, () => Array<boolean>(RASTER.b).fill(false));
  for (const s of w.rugzak) {
    if (s.id === behalve) continue;
    const [b, h] = vorm(c, s.item, s.gedraaid);
    for (let y = s.y; y < s.y + h; y++) for (let x = s.x; x < s.x + b; x++) if (g[y]) g[y]![x] = true;
  }
  return g;
}

export function past(w: Wezen, c: Content, item: string, x: number, y: number, gedraaid = false, behalve?: string): boolean {
  const [b, h] = vorm(c, item, gedraaid);
  if (x < 0 || y < 0 || x + b > RASTER.b || y + h > RASTER.h) return false;
  const g = bezet(w, c, behalve);
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + b; xx++) if (g[yy]![xx]) return false;
  return true;
}

/** eerste plek waar het past: eerst rechtop, dan gedraaid */
export function vrijePlek(w: Wezen, c: Content, item: string): { x: number; y: number; gedraaid: boolean } | null {
  for (const gedraaid of [false, true]) {
    for (let y = 0; y < RASTER.h; y++)
      for (let x = 0; x < RASTER.b; x++) if (past(w, c, item, x, y, gedraaid)) return { x, y, gedraaid };
  }
  return null;
}

/** leg een voorwerp op de eerste vrije plek; null als het niet past */
export function legIn(s: GameState, w: Wezen, c: Content, item: string): Stuk | null {
  const p = vrijePlek(w, c, item);
  if (!p) return null;
  const stuk: Stuk = { id: `s${s.teller++}`, item, x: p.x, y: p.y, ...(p.gedraaid ? { gedraaid: true } : {}) };
  w.rugzak.push(stuk);
  return stuk;
}

export function vrijeVakken(w: Wezen, c: Content): number {
  return bezet(w, c).flat().filter((v) => !v).length;
}

export function telSoort(w: Wezen, item: string): number {
  return w.rugzak.filter((s) => s.item === item).length;
}
