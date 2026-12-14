/**
 * De sessie: de spelstand, Terug (de vorige standen) en lokaal opslaan.
 * Elke opdracht werkt op een kopie; alleen als hij lukt, wordt hij de nieuwe stand.
 * Zo kan een geweigerde opdracht (te weinig mana, rugzak vol) nooit half iets veranderen.
 */
import { type Content, type GameState, type Uitkomst, nieuwSpel, plaatsMonster } from "@heldenbord/engine";
import { contentMetBestiary } from "./bestiarium.ts";

/** standaardcontent plus alle soorten uit de Universal Bestiary (docs/bestiary.md) */
export const content: Content = contentMetBestiary;
const SLEUTEL = "heldenbord-v1";
const MAX_TERUG = 60;

type Bewaard = { stand: GameState; terug: string[] };

function startStand(): GameState {
  const s = nieuwSpel(content, [{ soort: "tovenaar" }, { soort: "uil", baas: 0 }, { soort: "strijder" }, { soort: "jager" }], Date.now() % 100000);
  plaatsMonster(s, content, "trol");
  plaatsMonster(s, content, "ijsheks");
  return s;
}

/**
 * Beelden volgen altijd de content: een bewaard spel neemt bij het laden het beeld van de soort over.
 * Zo krijgt ook een lopend spel nieuwe plaatjes, en oudere opslag (vóór de beeldlaag) krijgt er een.
 * Een soort die de content niet (meer) kent, houdt zijn eigen beeld.
 */
function vulBeelden(s: GameState): GameState {
  for (const w of s.wezens) w.beeld = content.wezens[w.soort]?.beeld ?? w.beeld;
  return s;
}

function laad(): Bewaard {
  try {
    const ruw = localStorage.getItem(SLEUTEL);
    if (ruw) {
      const b = JSON.parse(ruw) as Bewaard;
      vulBeelden(b.stand);
      return b;
    }
  } catch {
    /* kapotte opslag: gewoon opnieuw beginnen */
  }
  return { stand: startStand(), terug: [] };
}

export class Sessie {
  stand: GameState;
  private terugLijst: string[];
  /** de stand vóór de laatste opdracht, voor het lichte "net verloren" stuk van de balken */
  vorige: GameState | null = null;
  veranderdOp = 0;
  private luisteraars = new Set<() => void>();

  constructor() {
    const b = laad();
    this.stand = b.stand;
    this.terugLijst = b.terug;
  }

  luister(f: () => void): () => void {
    this.luisteraars.add(f);
    return () => this.luisteraars.delete(f);
  }
  private meld() {
    for (const f of this.luisteraars) f();
  }
  private bewaar() {
    try {
      localStorage.setItem(SLEUTEL, JSON.stringify({ stand: this.stand, terug: this.terugLijst }));
    } catch {
      /* vol of geblokkeerd: dan alleen in het geheugen */
    }
  }

  /** voer een opdracht uit op een kopie; lukt het, dan wordt dat de stand (en kan hij terug) */
  doe(opdracht: (s: GameState, c: Content) => Uitkomst): Uitkomst {
    const voor = JSON.stringify(this.stand);
    const kopie = JSON.parse(voor) as GameState;
    const r = opdracht(kopie, content);
    if (r.ok) {
      this.netTerug = false;
      this.terugLijst.push(voor);
      if (this.terugLijst.length > MAX_TERUG) this.terugLijst.shift();
      this.vorige = this.stand;
      this.stand = kopie;
      this.veranderdOp = Date.now();
      this.bewaar();
    }
    this.meld();
    return r;
  }

  /** net Terug gedaan: dan speelt een monster niet vanzelf meteen opnieuw (anders kun je niet terug voorbij een monster) */
  netTerug = false;

  get kanTerug() {
    return this.terugLijst.length > 0;
  }

  /** Terug: de laatste stap ongedaan (inclusief de worpen) */
  terug(): void {
    const vorige = this.terugLijst.pop();
    if (!vorige) return;
    this.vorige = null;
    this.netTerug = true;
    this.stand = vulBeelden(JSON.parse(vorige) as GameState);
    this.bewaar();
    this.meld();
  }

  nieuwSpel(): void {
    this.stand = startStand();
    this.terugLijst = [];
    this.vorige = null;
    this.bewaar();
    this.meld();
  }
}

export const sessie = new Sessie();
