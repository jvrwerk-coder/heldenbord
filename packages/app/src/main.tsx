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

// de rafelfilters voor het perkament (één keer, voor alle kaarten)
document.body.insertAdjacentHTML("afterbegin", rafel);

/** het vel is 1280 × 800 (zoals de mockups) en schaalt mee met het scherm */
function schaal() {
  const k = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  document.documentElement.style.setProperty("--schaal", String(k));
}
window.addEventListener("resize", schaal);
schaal();

render(<App />, document.getElementById("app")!);
