/**
 * Kleurvarianten. Eén tint werkt op elk soort beeld:
 * - lijn-iconen krijgen een andere inktkleur (op papier) of lichtkleur (op donker),
 * - silhouetten een andere gloed en rand,
 * - echte plaatjes (WebP/PNG) een CSS-filter. Dat maakt het plaatje eerst neutraal (grijs, dan sepia)
 *   en kleurt het daarna, zodat een tint op elk plaatje dezelfde kleur geeft, welke kleur het ook had.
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
  vuur: { inkt: "#8a2c10", licht: "#f0915a", gloed: "rgba(230,110,40,.45)", rand: "rgba(255,160,90,.45)", filter: "grayscale(1) sepia(1) hue-rotate(-20deg) saturate(3) brightness(1.05)" },
  ijs: { inkt: "#24406b", licht: "#9cc8f0", gloed: "rgba(90,150,220,.45)", rand: "rgba(170,210,255,.5)", filter: "grayscale(1) sepia(1) hue-rotate(170deg) saturate(1.6) brightness(1.1)" },
  gif: { inkt: "#2f5a1c", licht: "#a6d37a", gloed: "rgba(110,170,60,.42)", rand: "rgba(170,220,120,.45)", filter: "grayscale(1) sepia(1) hue-rotate(55deg) saturate(2.4)" },
  woud: { inkt: "#3d4a1a", licht: "#c3c98a", gloed: "rgba(120,140,70,.35)", rand: "rgba(200,210,140,.35)", filter: "grayscale(1) sepia(1) hue-rotate(30deg) saturate(1.4) brightness(.95)" },
  steen: { inkt: "#3a3a3a", licht: "#c8c3b8", gloed: "rgba(150,145,135,.35)", rand: "rgba(210,205,195,.35)", filter: "grayscale(1) brightness(.95) contrast(1.05)" },
  ijzer: { inkt: "#2c3238", licht: "#c3ccd4", gloed: "rgba(140,155,170,.35)", rand: "rgba(200,215,230,.4)", filter: "grayscale(1) sepia(.2) hue-rotate(170deg) saturate(.9) brightness(1.05)" },
  goud: { inkt: "#7a5410", licht: "#f0c676", gloed: "rgba(240,198,118,.45)", rand: "rgba(255,220,150,.5)", filter: "grayscale(1) sepia(1) saturate(2.4) brightness(1.15)" },
  lucht: { inkt: "#2a5470", licht: "#b8e0f0", gloed: "rgba(150,210,240,.4)", rand: "rgba(200,235,255,.45)", filter: "grayscale(1) sepia(1) hue-rotate(160deg) saturate(1.1) brightness(1.25)" },
  schaduw: { inkt: "#3a2650", licht: "#c3a8e0", gloed: "rgba(120,80,170,.45)", rand: "rgba(190,160,230,.4)", filter: "grayscale(1) sepia(1) hue-rotate(225deg) saturate(1.6) brightness(.8)" },
  bloed: { inkt: "#6b1410", licht: "#f0a093", gloed: "rgba(208,87,74,.5)", rand: "rgba(255,150,130,.45)", filter: "grayscale(1) sepia(1) hue-rotate(-40deg) saturate(3.5) brightness(.85)" },
};
