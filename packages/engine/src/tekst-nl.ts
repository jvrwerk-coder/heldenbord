/** Elke gebeurtenis als gewone Nederlandse zin. Nooit worpgetallen (CLAUDE.md §5.14). */
import type { LogEvent } from "./model.ts";

const rondes = (n: number | null) => (n == null ? "" : n === 1 ? " (1 ronde)" : ` (${n} rondes)`);

export function zin(e: LogEvent): string {
  switch (e.t) {
    case "start": return "Het gevecht begint.";
    case "ronde": return `Ronde ${e.ronde} begint.`;
    case "kanNiet": return `${e.wie} kan niets doen en slaat over.`;
    case "effect": return `${e.wie}: ${e.fx}${rondes(e.duur)}.`;
    case "ververst": return `${e.wie}: ${e.fx} begint opnieuw.`;
    case "voorbij": return `${e.wie}: ${e.fx} is voorbij.`;
    case "weggehaald": return `${e.wie}: ${e.fx} is weg.`;
    case "weerstand": return `${e.wie} weerstaat ${e.fx}.`;
    case "raak": return e.superworp ? `Superworp! ${e.wie} raakt ${e.doel} met ${e.wapen}.` : `${e.wie} raakt ${e.doel} met ${e.wapen}.`;
    case "mis": return `${e.wie} mist ${e.doel}.`;
    case "ontwijkt": return `${e.wie} ontwijkt ${e.van}.`;
    case "schade": return `${e.wie} verliest ${e.n} leven.`;
    case "herstel": return `${e.wie} krijgt ${e.naar - e.van} ${e.bron} terug.`;
    case "spreekt": return e.doel ? `${e.wie} spreekt ${e.actie} op ${e.doel}.` : `${e.wie} spreekt ${e.actie}.`;
    case "verslagen": return `${e.wie} is verslagen!`;
    case "niemand": return `${e.wie} kan niemand raken.`;
    case "boos": return `${e.wie} is boos op ${e.op}.`;
    case "verloren": return "Alle helden zijn verslagen. Niemand gaat dood: ze worden weer wakker.";
    case "wakker": return `${e.wie} wordt wakker.`;
    case "gewonnen": return "Alle monsters zijn verslagen. Gewonnen!";
    case "rust": return "De helden rusten uit: leven en mana zijn weer vol.";
    case "begin": return "Het gevecht begint.";
    case "leert": return `${e.wie} leert de spreuk ${e.spreuk}.`;
    case "meester": return `${e.wie} is nu meester met ${e.wapen}: +1 schade.`;
    case "xp": return `${e.wie} krijgt ${e.n} XP (${e.reden}).`;
    case "niveau": return `${e.wie} is nu niveau ${e.niveau}! Kies een talent.`;
    case "talent": return `${e.wie} kiest ${e.talent}.`;
    case "draagt": return `${e.wie} draagt nu ${e.voorwerp}.`;
    case "doetAf": return `${e.wie} doet ${e.voorwerp} af.`;
    case "gebruikt": return e.doel ? `${e.wie} gooit ${e.voorwerp} naar ${e.doel}.` : `${e.wie} gebruikt ${e.voorwerp}.`;
    case "geeft": return `${e.wie} geeft ${e.voorwerp} aan ${e.aan}.`;
    case "buit": {
      const dingen = [e.goud ? `${e.goud} goud` : "", ...e.voorwerpen].filter(Boolean);
      return dingen.length ? `Buit van ${e.van}: ${dingen.join(", ")}.` : `${e.van} had niets bij zich.`;
    }
    case "opGrond": return `${e.voorwerp} past bij niemand en blijft liggen.`;
    case "erbij": return `${e.wie} doet mee.`;
    case "weg": return `${e.wie} gaat van tafel.`;
    case "tekst": return `${e.wie}: ${e.tekst}.`;
  }
}
