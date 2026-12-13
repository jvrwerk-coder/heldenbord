/**
 * Random-generator met seed (mulberry32). De toestand zit in GameState.rng,
 * dus Terug geeft precies hetzelfde gevecht terug en tests zijn reproduceerbaar.
 */
import type { GameState } from "./model.ts";

export function rnd(s: GameState): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** gooi een dobbelsteen met n kanten */
export const gooi = (s: GameState, n = 20) => 1 + Math.floor(rnd(s) * n);

/** schud een kopie van een lijst */
export function schud<T>(s: GameState, lijst: T[]): T[] {
  const a = [...lijst];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd(s) * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
