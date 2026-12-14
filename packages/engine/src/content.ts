/** De standaardcontent (JSON), getypt als Content. Eigen content kan later via import erbij. */
import type { Content } from "./model.ts";
import data from "../content/standaard.json" with { type: "json" };
import { metBuit } from "./buitlijsten.ts";

/** standaard.json plus alles wat buitlijsten kunnen geven (docs/loot.md §6) */
export const standaardContent = metBuit(data as unknown as Content);
