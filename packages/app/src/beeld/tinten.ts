/**
 * Kleurvarianten. Eén tint werkt op elk soort beeld:
 * - lijn-iconen krijgen een andere inktkleur (op papier) of lichtkleur (op donker),
 * - silhouetten een andere gloed en rand,
 * - echte plaatjes (WebP/PNG) een CSS-filter.
 * Een nieuwe tint hier toevoegen = meteen bruikbaar in alle content.
 */
export interface Tint {
  /** inkt voor lijn-iconen op perkament */
  inkt: string;
  /** lijnkleur op een donkere ondergrond */
  licht: string;
  /** gloed achter een silhouet */
  gloed: string;
  /** rand van een silhouet */
  rand: string;
  /** filter voor een echt plaatje */
  filter: string;
}

export const TINTEN: Record<string, Tint> = {
  vuur: { inkt: "#8a2c10", licht: "#f0915a", gloed: "rgba(230,110,40,.45)", rand: "rgba(255,160,90,.45)", filter: "sepia(.5) saturate(1.8) hue-rotate(-20deg)" },
  ijs: { inkt: "#24406b", licht: "#9cc8f0", gloed: "rgba(90,150,220,.45)", rand: "rgba(170,210,255,.5)", filter: "hue-rotate(180deg) saturate(.8) brightness(1.05)" },
  gif: { inkt: "#2f5a1c", licht: "#a6d37a", gloed: "rgba(110,170,60,.42)", rand: "rgba(170,220,120,.45)", filter: "hue-rotate(70deg) saturate(1.2)" },
  woud: { inkt: "#3d4a1a", licht: "#c3c98a", gloed: "rgba(120,140,70,.35)", rand: "rgba(200,210,140,.35)", filter: "hue-rotate(40deg) saturate(.8)" },
  steen: { inkt: "#3a3a3a", licht: "#c8c3b8", gloed: "rgba(150,145,135,.35)", rand: "rgba(210,205,195,.35)", filter: "grayscale(.7) brightness(.95)" },
  ijzer: { inkt: "#2c3238", licht: "#c3ccd4", gloed: "rgba(140,155,170,.35)", rand: "rgba(200,215,230,.4)", filter: "grayscale(.5) hue-rotate(180deg) saturate(.6)" },
  goud: { inkt: "#7a5410", licht: "#f0c676", gloed: "rgba(240,198,118,.45)", rand: "rgba(255,220,150,.5)", filter: "sepia(.6) saturate(1.6) brightness(1.08)" },
  lucht: { inkt: "#2a5470", licht: "#b8e0f0", gloed: "rgba(150,210,240,.4)", rand: "rgba(200,235,255,.45)", filter: "hue-rotate(160deg) saturate(.7) brightness(1.1)" },
  schaduw: { inkt: "#3a2650", licht: "#c3a8e0", gloed: "rgba(120,80,170,.45)", rand: "rgba(190,160,230,.4)", filter: "hue-rotate(240deg) saturate(.9) brightness(.85)" },
  bloed: { inkt: "#6b1410", licht: "#f0a093", gloed: "rgba(208,87,74,.5)", rand: "rgba(255,150,130,.45)", filter: "sepia(.4) saturate(2) hue-rotate(-35deg)" },
};
