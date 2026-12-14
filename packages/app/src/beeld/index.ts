/** De beeldlaag. Zie bank.ts voor hoe beelden gevonden worden en docs/graphics.md voor de werkwijze. */
import type { BeeldRef, Wezen } from "@heldenbord/engine";
import { levend, wapen, waarde } from "@heldenbord/engine";
import { heeftPlaatje, variant } from "./bank.ts";
import { content as c } from "../sessie.ts";

export { Beeld, isFles, type Ondergrond } from "./Beeld.tsx";
export { alleSleutels, bron, heeftPlaatje, plaatjeUrl, variant } from "./bank.ts";
export { TINTEN } from "./tinten.ts";

/** het beeld van het wapen waarmee iemand aanvalt: hergebruikt het voorwerp, anders zwaard of boog */
export function wapenBeeld(w: Wezen): BeeldRef {
  const wp = wapen(w, c);
  return (wp.id && c.voorwerpen[wp.id]?.beeld) || (wp.bereik ? "icoon/boog" : "icoon/zwaard");
}

/** Hoe een wezen erbij staat; elke stand heeft (als het plaatje er is) een eigen portret: wezen/<naam>-<stand>. */
export type Portretstand = "ko" | "gewond" | "groei";

/** onder dit deel van het maximale leven kijkt een held gewond */
export const GEWOND_ONDER = 1 / 3;

/** bewusteloos gaat voor gewond, gewond voor groei (een talent dat klaarligt na een nieuw niveau) */
export function portretstand(w: Wezen): Portretstand | null {
  if (!levend(w)) return "ko";
  if (w.nu.leven <= waarde(w, "leven", c) * GEWOND_ONDER) return "gewond";
  if ((w.open ?? 0) > 0) return "groei";
  return null;
}

/**
 * Het portret van een wezen in zijn huidige stand. Is er voor die stand geen plaatje
 * (monsters, eigen wezens), dan blijft het gewone beeld staan; de variant (tint, maat, spiegel) blijft altijd.
 */
export function portret(w: Wezen, standaard = "wezen/trol"): BeeldRef {
  const v = variant(w.beeld, standaard);
  const stand = portretstand(w);
  const sleutel = stand && `${v.van}-${stand}`;
  return sleutel && heeftPlaatje(sleutel) ? { ...v, van: sleutel } : v;
}
