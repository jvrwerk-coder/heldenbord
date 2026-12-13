/** De beeldlaag. Zie bank.ts voor hoe beelden gevonden worden en docs/graphics.md voor de werkwijze. */
import type { BeeldRef, Wezen } from "@heldenbord/engine";
import { wapen } from "@heldenbord/engine";
import { content as c } from "../sessie.ts";

export { Beeld, isFles, type Ondergrond } from "./Beeld.tsx";
export { alleSleutels, bron, heeftPlaatje, plaatjeUrl, variant } from "./bank.ts";
export { TINTEN } from "./tinten.ts";

/** het beeld van het wapen waarmee iemand aanvalt: hergebruikt het voorwerp, anders zwaard of boog */
export function wapenBeeld(w: Wezen): BeeldRef {
  const wp = wapen(w, c);
  return (wp.id && c.voorwerpen[wp.id]?.beeld) || (wp.bereik ? "icoon/boog" : "icoon/zwaard");
}
