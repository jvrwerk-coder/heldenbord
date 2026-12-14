/**
 * De omgeving van het kamp: een landschap, tot drie plekken en de tijd van de dag (docs/rustscherm.md).
 * Dit is interface, geen spelregel: de engine kent geen plaatsen. De keuze staat daarom los van het spel
 * in de opslag van dit toestel en blijft staan, ook bij een nieuw spel.
 *
 * Landschappen en plekken komen vanzelf uit de beeldbank (img/sfeer/land-*, img/plek/*):
 * zet er een nieuw beeld bij en het staat meteen in de kiezer.
 */
import { useEffect, useState } from "preact/hooks";
import { alleSleutels } from "./beeld/bank.ts";

export type Tijd = "schemer" | "nacht";
export interface Omgeving { land: string; plekken: string[]; tijd: Tijd }

export const MAX_PLEKKEN = 3;
const SLEUTEL = "heldenbord-omgeving";

/** namen zoals de spelers ze zien */
const NAAM: Record<string, string> = {
  bergen: "Bergen", heuvels: "Heuvels", woestijn: "Woestijn", woud: "Woud", kust: "Kust", sneeuw: "Sneeuw", moeras: "Moeras", vlakte: "Vlakte",
  kampvuur: "Kampvuur", kasteel: "Kasteel", grot: "Grot", steiger: "Steiger", ruine: "Ruïne", tempel: "Tempel", smidse: "Smidse",
  winkel: "Winkel", herberg: "Herberg", toren: "Toren", molen: "Molen", waterput: "Waterput", tenten: "Tenten", mijn: "Mijn",
  brug: "Brug", runestenen: "Runestenen", eik: "Oude eik", wachttoren: "Wachttoren",
};
export const naamVan = (n: string) => NAAM[n] ?? n.charAt(0).toUpperCase() + n.slice(1);

/** wat er aan beelden is */
export const landen = () => alleSleutels().filter((s) => s.startsWith("sfeer/land-")).map((s) => s.slice("sfeer/land-".length));
export const plekken = () => alleSleutels().filter((s) => s.startsWith("plek/")).map((s) => s.slice("plek/".length));

function standaard(): Omgeving {
  const l = landen(), p = plekken();
  return {
    land: l.includes("woud") ? "woud" : l[0] ?? "",
    plekken: ["tenten", "kampvuur", "eik"].filter((n) => p.includes(n)),
    tijd: "schemer",
  };
}

function lees(): Omgeving {
  try {
    const o = JSON.parse(localStorage.getItem(SLEUTEL) ?? "null") as Partial<Omgeving> | null;
    if (o && typeof o.land === "string" && Array.isArray(o.plekken)) {
      return { land: o.land, plekken: o.plekken.slice(0, MAX_PLEKKEN), tijd: o.tijd === "nacht" ? "nacht" : "schemer" };
    }
  } catch { /* kapotte opslag: standaard */ }
  return standaard();
}

let huidig = lees();
const luisteraars = new Set<(o: Omgeving) => void>();

export function zetOmgeving(o: Omgeving) {
  huidig = o;
  try { localStorage.setItem(SLEUTEL, JSON.stringify(o)); } catch { /* vol of uit: dan alleen deze sessie */ }
  luisteraars.forEach((f) => f(o));
}

/** een willekeurige omgeving: één landschap, twee of drie plekken, vaak met een kampvuur */
export function verrassing(): Omgeving {
  const kies = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]!;
  const l = landen(), p = plekken().filter((n) => n !== "kampvuur");
  const n = Math.random() < 0.5 ? 2 : 3;
  const gekozen: string[] = [];
  while (gekozen.length < n - 1 && gekozen.length < p.length) {
    const x = kies(p);
    if (!gekozen.includes(x)) gekozen.push(x);
  }
  if (plekken().includes("kampvuur")) gekozen.splice(1, 0, "kampvuur");
  return { land: l.length ? kies(l) : "", plekken: gekozen.slice(0, MAX_PLEKKEN), tijd: Math.random() < 0.3 ? "nacht" : "schemer" };
}

export function useOmgeving(): Omgeving {
  const [o, setO] = useState(huidig);
  useEffect(() => { luisteraars.add(setO); return () => { luisteraars.delete(setO); }; }, []);
  return o;
}
