import { render } from "preact";
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/alegreya-sans/400.css";
import "@fontsource/alegreya-sans/400-italic.css";
import "@fontsource/alegreya-sans/700.css";
import "./stijl/nevel.css";
import "./stijl/mist.css";
import "./app.css";
import "./kamp.css";
import "./buitscherm.css";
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
window.addEventListener("orientationchange", () => setTimeout(schaal, 200));
schaal();

// telefoon en tablet: bij de eerste tik schermvullend en liggend (Android; op iPhone blijft de draai-melding)
const aanraak = matchMedia("(pointer: coarse)").matches;
if (aanraak) {
  const vol = () => {
    const el = document.documentElement;
    window.removeEventListener("pointerup", vol); // één keer; wie eruit gaat, wil eruit
    if (document.fullscreenElement || !el.requestFullscreen) return;
    el.requestFullscreen({ navigationUI: "hide" })
      .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.("landscape"))
      .catch(() => { /* niet toegestaan: dan gewoon in de browser */ });
  };
  window.addEventListener("pointerup", vol);
}
// geen vasthoud-menu of sleepbeeld van de browser
window.addEventListener("contextmenu", (e) => e.preventDefault());

// #beelden: welke beelden er zijn, wie ze gebruikt en wat het meeste oplevert om te maken
const Scherm = () => (location.hash === "#beelden" ? <Beeldenoverzicht /> : <App />);
window.addEventListener("hashchange", () => render(<Scherm />, document.getElementById("app")!));
render(<Scherm />, document.getElementById("app")!);

// rechtop gehouden: vraag om te draaien (de tafel is liggend)
document.body.insertAdjacentHTML("beforeend", `<div class="draai"><div class="draai-tel"></div><p>Draai je telefoon</p><p class="u">Heldenbord is een liggende speeltafel.</p></div>`);
