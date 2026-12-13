/** De standaardcontent (JSON), getypt als Content. Eigen content kan later via import erbij. */
import type { Content } from "./model.ts";
import data from "../content/standaard.json" with { type: "json" };

export const standaardContent = data as unknown as Content;
