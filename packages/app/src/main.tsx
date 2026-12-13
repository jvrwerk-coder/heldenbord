import { render } from "preact";
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/alegreya-sans/400.css";
import "@fontsource/alegreya-sans/400-italic.css";
import "@fontsource/alegreya-sans/700.css";
import "./stijl/nevel.css";
import "./stijl/mist.css";
import "./app.css";
import rafel from "./stijl/rafel.svg.txt?raw";
import { App } from "./App.tsx";
import { alleSleutels, plaatjeUrl } from "./beeld/index.ts";
import { Beeldenoverzicht } from "./beeld/Overzicht.tsx";

// sfeerbeelden (perkament, tafel …): een bestand in src/beeld/img/sfeer/ vervangt de getekende versie overal
for (const k of alleSleutels().filter((k) => k.startsWith("sfeer/"))) {
  const naam = k.slice(6);
  document.documentElement.style.setProperty(`--sfeer-${naam}`, `url("${plaatjeUrl(k)}")`);
  document.body.classList.add(`sfeer-${naam}`);
}

// de rafelfilters voor het perkament (één keer, voor alle kaarten)
document.body.insertAdjacentHTML("afterbegin", rafel);

/** het vel is 1280 × 800 (zoals de mockups) en schaalt mee met het scherm */
function schaal() {
  const k = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  document.documentElement.style.setProperty("--schaal", String(k));
}
window.addEventListener("resize", schaal);
schaal();

// #beelden: welke beelden er zijn, wie ze gebruikt en wat het meeste oplevert om te maken
const Scherm = () => (location.hash === "#beelden" ? <Beeldenoverzicht /> : <App />);
window.addEventListener("hashchange", () => render(<Scherm />, document.getElementById("app")!));
render(<Scherm />, document.getElementById("app")!);
