/** Is het gevecht haalbaar? Label met kleur, plus de inschatting van de huidige stand (zie engine/inschatting.ts). */
import { useMemo } from "preact/hooks";
import { type GameState, type Inschatting, type Zwaarte, schatGevecht } from "@heldenbord/engine";
import { content as c } from "./sessie.ts";

export const NAAM_ZWAARTE: Record<Zwaarte, string> = {
  makkelijk: "Makkelijk", leuk: "Leuk gevecht", spannend: "Spannend", zwaar: "Zwaar", "te zwaar": "Te zwaar",
};

/** opnieuw schatten bij elke stap in het gevecht (het logboek groeit bij elke stap) */
export function useInschatting(s: GameState): Inschatting | null {
  return useMemo(() => schatGevecht(s, c), [s.log.length, s.wezens.length, s]);
}

/** het label: vijf treden van makkelijk tot te zwaar, met een balkje als winkans-gevoel zonder getallen */
export function ZwaarteLabel({ z, klein = false, onClick }: { z: Inschatting; klein?: boolean; onClick?: (e: Event) => void }) {
  const treden: Zwaarte[] = ["makkelijk", "leuk", "spannend", "zwaar", "te zwaar"];
  const i = treden.indexOf(z.zwaarte);
  return (
    <span class={`zwaarte z${i} ${klein ? "klein" : ""} ${onClick ? "knop" : ""}`} onClick={onClick} title={z.uitleg}>
      <span class="treden">{treden.map((t, j) => <i key={t} class={j === i ? "aan" : ""} />)}</span>
      {NAAM_ZWAARTE[z.zwaarte]}
    </span>
  );
}
